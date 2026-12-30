import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { accessApi, type AccessBundleRequest, type AccessRoleRequest } from '@/api/access'
import { usersApi } from '@/api/users'
import { useAuthStore } from '@/store/auth'
import Button from '@/components/Button'
import Card from '@/components/Card'
import Badge from '@/components/Badge'

const inputStyle = {
    padding: '.65rem .9rem',
    border: '1px solid var(--border)',
    borderRadius: 10,
    fontSize: '.9rem',
    width: '100%',
}

const emptyBundle: AccessBundleRequest = {
    code: '',
    name: '',
    description: '',
    permissionCodes: [],
}

const emptyRole: AccessRoleRequest = {
    code: '',
    name: '',
    description: '',
    bundlePublicIds: [],
}

export default function AccessManagementPanel() {
    const qc = useQueryClient()
    const [bundleForm, setBundleForm] = useState<AccessBundleRequest>(emptyBundle)
    const [editingBundleId, setEditingBundleId] = useState<string | null>(null)
    const [roleForm, setRoleForm] = useState<AccessRoleRequest>(emptyRole)
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null)
    const [selectedUserPublicId, setSelectedUserPublicId] = useState('')
    const [roleAssignmentDraft, setRoleAssignmentDraft] = useState<{ userPublicId: string; rolePublicIds: string[] } | null>(null)
    const currentUser = useAuthStore(state => state.user)
    const canReadAccess = useAuthStore(state => state.hasPermission('access.read') || state.hasPermission('access.manage'))
    const canManageAccess = useAuthStore(state => state.hasPermission('access.manage'))
    const canReadUsers = useAuthStore(state => state.hasPermission('user.read'))

    const permissionsQuery = useQuery({
        queryKey: ['access', 'permissions'],
        queryFn: accessApi.permissions,
        enabled: canReadAccess,
    })
    const bundlesQuery = useQuery({
        queryKey: ['access', 'bundles'],
        queryFn: accessApi.bundles,
        enabled: canReadAccess,
    })
    const rolesQuery = useQuery({
        queryKey: ['access', 'roles'],
        queryFn: accessApi.roles,
        enabled: canReadAccess,
    })
    const usersQuery = useQuery({
        queryKey: ['users', 'access-assignment'],
        queryFn: () => usersApi.list(0, 100),
        enabled: canManageAccess && canReadUsers,
    })
    const userRolesQuery = useQuery({
        queryKey: ['access', 'user-roles', selectedUserPublicId],
        queryFn: () => accessApi.userRoles(selectedUserPublicId),
        enabled: canManageAccess && Boolean(selectedUserPublicId),
    })

    const assignedRolePublicIds = roleAssignmentDraft?.userPublicId === selectedUserPublicId
        ? roleAssignmentDraft.rolePublicIds
        : userRolesQuery.data?.filter(role => !role.builtIn).flatMap(role => role.publicId ? [role.publicId] : []) ?? []

    const permissions = useMemo(() => permissionsQuery.data ?? [], [permissionsQuery.data])
    const bundles = bundlesQuery.data ?? []
    const roles = rolesQuery.data ?? []
    const groupedPermissions = useMemo(() => {
        return permissions.reduce<Record<string, typeof permissions>>((groups, permission) => {
            groups[permission.domain] ??= []
            groups[permission.domain].push(permission)
            return groups
        }, {})
    }, [permissions])

    const refreshAccess = async () => {
        await Promise.all([
            qc.invalidateQueries({ queryKey: ['access', 'permissions'] }),
            qc.invalidateQueries({ queryKey: ['access', 'bundles'] }),
            qc.invalidateQueries({ queryKey: ['access', 'roles'] }),
        ])
    }

    const bundleMutation = useMutation({
        mutationFn: () => editingBundleId === null
            ? accessApi.createBundle(bundleForm)
            : accessApi.updateBundle(editingBundleId, bundleForm),
        onSuccess: async () => {
            toast.success(editingBundleId === null ? 'Access bundle created.' : 'Access bundle updated.')
            setBundleForm(emptyBundle)
            setEditingBundleId(null)
            await refreshAccess()
        },
        onError: () => toast.error('Unable to save access bundle. Check its code and permission selection.'),
    })

    const assignmentMutation = useMutation({
        mutationFn: () => accessApi.assignRoles(selectedUserPublicId, assignedRolePublicIds),
        onSuccess: async () => {
            toast.success('Custom access roles assigned.')
            await qc.invalidateQueries({ queryKey: ['access', 'user-roles', selectedUserPublicId] })
        },
        onError: () => toast.error('Unable to update access assignments.'),
    })

    const deleteBundleMutation = useMutation({
        mutationFn: accessApi.deleteBundle,
        onSuccess: async () => {
            toast.success('Access bundle deleted.')
            await refreshAccess()
        },
        onError: () => toast.error('Bundle is still assigned to a role or cannot be deleted.'),
    })

    const roleMutation = useMutation({
        mutationFn: () => editingRoleId === null
            ? accessApi.createRole(roleForm)
            : accessApi.updateRole(editingRoleId, roleForm),
        onSuccess: async () => {
            toast.success(editingRoleId === null ? 'Custom role created.' : 'Custom role updated.')
            setRoleForm(emptyRole)
            setEditingRoleId(null)
            await refreshAccess()
        },
        onError: () => toast.error('Unable to save role. Check its code and selected bundles.'),
    })

    const deleteRoleMutation = useMutation({
        mutationFn: accessApi.deleteRole,
        onSuccess: async () => {
            toast.success('Custom role deleted.')
            await refreshAccess()
        },
        onError: () => toast.error('Role is still assigned to a user or cannot be deleted.'),
    })

    const editBundle = (bundle: (typeof bundles)[number]) => {
        if (!canManageAccess) return
        if (!bundle.publicId) return
        setEditingBundleId(bundle.publicId)
        setBundleForm({
            code: bundle.code,
            name: bundle.name,
            description: bundle.description ?? '',
            permissionCodes: bundle.permissionCodes,
        })
    }

    const editRole = (role: (typeof roles)[number]) => {
        if (!canManageAccess) return
        if (!role.publicId) return
        setEditingRoleId(role.publicId)
        setRoleForm({
            code: role.code,
            name: role.name,
            description: role.description ?? '',
            bundlePublicIds: role.bundlePublicIds ?? [],
        })
    }

    const togglePermission = (code: string) => {
        if (!canManageAccess) return
        setBundleForm(current => ({
            ...current,
            permissionCodes: current.permissionCodes.includes(code)
                ? current.permissionCodes.filter(item => item !== code)
                : [...current.permissionCodes, code],
        }))
    }

    const toggleBundle = (publicId: string) => {
        if (!canManageAccess) return
        setRoleForm(current => ({
            ...current,
            bundlePublicIds: current.bundlePublicIds.includes(publicId)
                ? current.bundlePublicIds.filter(item => item !== publicId)
                : [...current.bundlePublicIds, publicId],
        }))
    }

    const loading = canReadAccess && (permissionsQuery.isLoading || bundlesQuery.isLoading || rolesQuery.isLoading)
    const failed = canReadAccess && (permissionsQuery.isError || bundlesQuery.isError || rolesQuery.isError)

    if (!canReadAccess) return <Card><p style={{ padding: '1.5rem' }}>You do not have permission to read access configuration.</p></Card>
    if (loading) return <Card><p style={{ padding: '1.5rem' }}>Loading access catalogue…</p></Card>
    if (failed) return <Card><div style={{ padding: '1.5rem' }}><p>Unable to load access roles and bundles.</p><Button onClick={() => { permissionsQuery.refetch(); bundlesQuery.refetch(); rolesQuery.refetch() }}>Retry</Button></div></Card>

    return (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
            <Card style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Access bundles</h2>
                        <p style={{ margin: '.35rem 0 0', color: 'var(--muted)', fontSize: '.88rem' }}>Group domain permissions into reusable access bundles.</p>
                    </div>
                    <Badge variant="info">{bundles.length} bundles</Badge>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    {canManageAccess && <form onSubmit={event => { event.preventDefault(); bundleMutation.mutate() }} style={{ display: 'grid', gap: '.7rem', alignContent: 'start' }}>
                        <h3 style={{ margin: 0, fontSize: '.95rem' }}>{editingBundleId === null ? 'Create bundle' : 'Edit custom bundle'}</h3>
                        <input aria-label="Bundle code" required pattern="[A-Z][A-Z0-9_]{2,79}" placeholder="BUNDLE_CODE" value={bundleForm.code} disabled={editingBundleId !== null} onChange={event => setBundleForm({ ...bundleForm, code: event.target.value.toUpperCase() })} style={inputStyle} />
                        <input aria-label="Bundle name" required maxLength={120} placeholder="Bundle name" value={bundleForm.name} onChange={event => setBundleForm({ ...bundleForm, name: event.target.value })} style={inputStyle} />
                        <textarea aria-label="Bundle description" maxLength={500} placeholder="Description (optional)" value={bundleForm.description} onChange={event => setBundleForm({ ...bundleForm, description: event.target.value })} style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }} />
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <Button type="submit" disabled={bundleMutation.isPending || bundleForm.permissionCodes.length === 0}>{bundleMutation.isPending ? 'Saving…' : 'Save bundle'}</Button>
                            {editingBundleId !== null && <Button type="button" variant="secondary" onClick={() => { setBundleForm(emptyBundle); setEditingBundleId(null) }}>Cancel</Button>}
                        </div>
                    </form>}
                    <div style={{ maxHeight: 360, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 10, padding: '.75rem' }}>
                        <strong style={{ fontSize: '.9rem' }}>Permissions ({bundleForm.permissionCodes.length} selected)</strong>
                        {Object.entries(groupedPermissions).sort(([a], [b]) => a.localeCompare(b)).map(([domain, items]) => (
                            <div key={domain} style={{ marginTop: '.75rem' }}>
                                <h4 style={{ textTransform: 'capitalize', margin: '0 0 .4rem', fontSize: '.85rem' }}>{domain}</h4>
                                <div style={{ display: 'grid', gap: '.35rem' }}>
                                    {items.map(permission => (
                                        <label key={permission.code} style={{ display: 'flex', alignItems: 'flex-start', gap: '.5rem', fontSize: '.82rem' }}>
                                            <input type="checkbox" checked={bundleForm.permissionCodes.includes(permission.code)} disabled={!canManageAccess} onChange={() => togglePermission(permission.code)} />
                                            <span><strong>{permission.code}</strong><br /><span style={{ color: 'var(--muted)' }}>{permission.description}</span></span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ display: 'grid', gap: '.5rem', marginTop: '1rem' }}>
                    {bundles.map(bundle => (
                        <div key={bundle.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTop: '1px solid var(--border)', paddingTop: '.65rem' }}>
                            <div>
                                <strong>{bundle.name}</strong> <code style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{bundle.code}</code>
                                <div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{bundle.permissionCodes.length} permissions · {bundle.description ?? 'No description'}</div>
                            </div>
                            {bundle.builtIn ? <Badge variant="neutral">Built-in · locked</Badge> : canManageAccess ? <div style={{ display: 'flex', gap: '.4rem' }}>
                                <Button size="sm" variant="secondary" onClick={() => editBundle(bundle)} disabled={!bundle.publicId}>Edit</Button>
                                <Button size="sm" variant="danger" disabled={deleteBundleMutation.isPending || !bundle.publicId} onClick={() => {
                                    if (window.confirm(`Delete access bundle ${bundle.name}? It must not be assigned to any role.`)) {
                                        if (bundle.publicId) deleteBundleMutation.mutate(bundle.publicId)
                                    }
                                }}>Delete</Button>
                            </div> : <Badge variant="neutral">Read only</Badge>}
                        </div>
                    ))}
                </div>
            </Card>

            <Card style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Access roles</h2>
                        <p style={{ margin: '.35rem 0 0', color: 'var(--muted)', fontSize: '.88rem' }}>Combine one or more bundles into a reusable role.</p>
                    </div>
                    <Badge variant="info">{roles.length} roles</Badge>
                </div>
                {canManageAccess && <form onSubmit={event => { event.preventDefault(); roleMutation.mutate() }} style={{ display: 'grid', gap: '.7rem', marginTop: '1rem', maxWidth: 680 }}>
                    <h3 style={{ margin: 0, fontSize: '.95rem' }}>{editingRoleId === null ? 'Create custom role' : 'Edit custom role'}</h3>
                    <input aria-label="Role code" required pattern="[A-Z][A-Z0-9_]{2,79}" placeholder="CUSTOM_ROLE_CODE" value={roleForm.code} disabled={editingRoleId !== null} onChange={event => setRoleForm({ ...roleForm, code: event.target.value.toUpperCase() })} style={inputStyle} />
                    <input aria-label="Role name" required maxLength={120} placeholder="Role name" value={roleForm.name} onChange={event => setRoleForm({ ...roleForm, name: event.target.value })} style={inputStyle} />
                    <textarea aria-label="Role description" maxLength={500} placeholder="Description (optional)" value={roleForm.description} onChange={event => setRoleForm({ ...roleForm, description: event.target.value })} style={{ ...inputStyle, minHeight: 65, resize: 'vertical' }} />
                    <fieldset style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '.75rem', display: 'flex', flexWrap: 'wrap', gap: '.75rem' }}>
                        <legend style={{ padding: '0 .3rem', fontSize: '.85rem' }}>Bundles ({roleForm.bundlePublicIds.length} selected)</legend>
                        {bundles.map(bundle => (
                            <label key={bundle.id} style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.85rem' }}>
                                <input type="checkbox" checked={Boolean(bundle.publicId && roleForm.bundlePublicIds.includes(bundle.publicId))} disabled={!bundle.publicId || bundle.code === 'ADMINISTRATOR_FULL_ACCESS'} onChange={() => bundle.publicId && toggleBundle(bundle.publicId)} />
                                {bundle.name} {bundle.code === 'ADMINISTRATOR_FULL_ACCESS' && '(reserved)'}
                            </label>
                        ))}
                    </fieldset>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Button type="submit" disabled={roleMutation.isPending || roleForm.bundlePublicIds.length === 0}>{roleMutation.isPending ? 'Saving…' : 'Save role'}</Button>
                        {editingRoleId !== null && <Button type="button" variant="secondary" onClick={() => { setRoleForm(emptyRole); setEditingRoleId(null) }}>Cancel</Button>}
                    </div>
                </form>}
                <div style={{ display: 'grid', gap: '.5rem', marginTop: '1rem' }}>
                    {roles.map(role => (
                        <div key={role.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTop: '1px solid var(--border)', paddingTop: '.65rem' }}>
                            <div>
                                <strong>{role.name}</strong> <code style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{role.code}</code>
                                <div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{role.bundleCodes.join(', ') || 'No bundles'} · {role.description ?? 'No description'}</div>
                            </div>
                            {role.builtIn ? <Badge variant="neutral">Built-in · locked</Badge> : canManageAccess ? <div style={{ display: 'flex', gap: '.4rem' }}>
                                <Button size="sm" variant="secondary" onClick={() => editRole(role)} disabled={!role.publicId}>Edit</Button>
                                <Button size="sm" variant="danger" disabled={deleteRoleMutation.isPending || !role.publicId} onClick={() => {
                                    if (window.confirm(`Delete custom role ${role.name}? It must not be assigned to any user.`)) {
                                        if (role.publicId) deleteRoleMutation.mutate(role.publicId)
                                    }
                                }}>Delete</Button>
                            </div> : <Badge variant="neutral">Read only</Badge>}
                        </div>
                    ))}
                </div>
            </Card>

            {canManageAccess && canReadUsers && <Card style={{ padding: '1.25rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Assign custom roles</h2>
                <p style={{ margin: '.35rem 0 1rem', color: 'var(--muted)', fontSize: '.88rem' }}>
                    Select another user and replace their custom role assignments. Their built-in compatibility role is preserved.
                </p>
                <div style={{ maxWidth: 560, display: 'grid', gap: '.8rem' }}>
                    <label>
                        <span style={{ display: 'block', marginBottom: '.35rem', fontSize: '.88rem' }}>User account</span>
                        <select
                            aria-label="User account for role assignment"
                            value={selectedUserPublicId}
                            onChange={event => { setSelectedUserPublicId(event.target.value); setRoleAssignmentDraft(null) }}
                            style={inputStyle}
                        >
                            <option value="">Select another user</option>
                            {usersQuery.data?.content
                                .filter(user => user.publicId && user.username !== currentUser?.username)
                                .map(user => (
                                    <option key={user.publicId} value={user.publicId}>
                                        {user.username} · {user.employeeName ?? user.role.replace('ROLE_', '')}
                                    </option>
                                ))}
                        </select>
                    </label>
                    {selectedUserPublicId && userRolesQuery.isLoading && <p role="status">Loading current role assignments…</p>}
                    {selectedUserPublicId && userRolesQuery.isError && <p role="alert">Unable to load current assignments. Try selecting the user again.</p>}
                    {selectedUserPublicId && userRolesQuery.data && (
                        <>
                            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '.8rem' }}>
                                <strong style={{ fontSize: '.9rem' }}>Built-in roles (preserved)</strong>
                                <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.5rem' }}>
                                    {userRolesQuery.data.filter(role => role.builtIn).map(role => (
                                        <Badge key={role.id} variant="neutral">{role.name}</Badge>
                                    ))}
                                    {userRolesQuery.data.every(role => !role.builtIn) && <span style={{ color: 'var(--muted)', fontSize: '.85rem' }}>No built-in role found.</span>}
                                </div>
                            </div>
                            <fieldset style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '.8rem', display: 'grid', gap: '.5rem' }}>
                                <legend style={{ padding: '0 .3rem', fontSize: '.9rem' }}>Custom roles ({assignedRolePublicIds.length} selected)</legend>
                                {roles.filter(role => !role.builtIn && role.publicId).map(role => (
                                    <label key={role.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '.5rem', fontSize: '.85rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={Boolean(role.publicId && assignedRolePublicIds.includes(role.publicId))}
                                            onChange={() => {
                                                const rolePublicId = role.publicId
                                                if (!rolePublicId) return
                                                setRoleAssignmentDraft(current => {
                                                    const currentIds = current?.userPublicId === selectedUserPublicId
                                                        ? current.rolePublicIds
                                                        : userRolesQuery.data?.filter(item => !item.builtIn).flatMap(item => item.publicId ? [item.publicId] : []) ?? []
                                                    return {
                                                        userPublicId: selectedUserPublicId,
                                                        rolePublicIds: currentIds.includes(rolePublicId)
                                                            ? currentIds.filter(id => id !== rolePublicId)
                                                            : [...currentIds, rolePublicId],
                                                    }
                                                })
                                            }}
                                        />
                                        <span><strong>{role.name}</strong> <code>{role.code}</code><br /><span style={{ color: 'var(--muted)' }}>{role.bundleCodes.join(', ')}</span></span>
                                    </label>
                                ))}
                                {roles.every(role => role.builtIn) && <p style={{ color: 'var(--muted)', margin: 0 }}>Create a custom role before assigning it.</p>}
                            </fieldset>
                            <Button
                                onClick={() => assignmentMutation.mutate()}
                                disabled={assignmentMutation.isPending || userRolesQuery.isLoading || userRolesQuery.isError}
                            >
                                {assignmentMutation.isPending ? 'Saving assignments…' : 'Save role assignments'}
                            </Button>
                        </>
                    )}
                    {usersQuery.isError && <p role="alert">Unable to load user accounts for assignment.</p>}
                </div>
            </Card>}
            {canManageAccess && !canReadUsers && <Card><p style={{ padding: '1rem' }}>Role assignment requires the user-directory read permission as well as access management.</p></Card>}
        </div>
    )
}
