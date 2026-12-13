import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, Modal, Select, Space, Switch, Tabs, Table, Tag, Popconfirm, message } from 'antd';
import { UserOutlined, SafetyOutlined, HistoryOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { request } from '@/request';
import { useDate } from '@/settings';

const PERMISSION_MODULES = [
  { key: 'master_data', label: 'Master & Aset' },
  { key: 'sirkulasi', label: 'Sirkulasi & BAST' },
  { key: 'pemeliharaan', label: 'Pemeliharaan & QC' },
  { key: 'rekonsiliasi', label: 'Rekonsiliasi' },
  { key: 'kmeans', label: 'Engine K-Means' },
  { key: 'audit_alert', label: 'Audit & Alert' },
  { key: 'user_rbac', label: 'User & RBAC' },
];

const DEFAULT_PERMISSIONS_BY_ROLE = {
  admin_subbagrenmin: { master_data: true, sirkulasi: true, pemeliharaan: true, rekonsiliasi: true, kmeans: true, audit_alert: true, user_rbac: true },
  operator_teknisi: { master_data: true, sirkulasi: true, pemeliharaan: true, rekonsiliasi: false, kmeans: false, audit_alert: false, user_rbac: false },
  satker: { master_data: false, sirkulasi: true, pemeliharaan: true, rekonsiliasi: false, kmeans: false, audit_alert: false, user_rbac: false },
  pengawas_internal: { master_data: false, sirkulasi: false, pemeliharaan: false, rekonsiliasi: true, kmeans: true, audit_alert: true, user_rbac: false },
  kabid_tik: { master_data: false, sirkulasi: false, pemeliharaan: false, rekonsiliasi: true, kmeans: false, audit_alert: true, user_rbac: false },
};

const ROLE_OPTIONS = [
  { value: 'admin_subbagrenmin', label: 'Admin Subbagrenmin', color: '#1d39c4' },
  { value: 'operator_teknisi', label: 'Operator / Teknisi (Tekkom & Tekinfo)', color: '#0958d9' },
  { value: 'satker', label: 'Satker / Personel Pengguna', color: '#08979c' },
  { value: 'pengawas_internal', label: 'Pengawas Internal (Auditor BID TIK)', color: '#d48806' },
  { value: 'kabid_tik', label: 'Kepala Bidang TIK (Pimpinan)', color: '#531dab' },
];

const ROLE_MAP = Object.fromEntries(ROLE_OPTIONS.map((r) => [r.value, r]));

const ROLES_DATA = [
  { id_role: 1, kode: 'admin_subbagrenmin', nama_role: 'Admin Subbagrenmin', akses: 'Kelola user & RBAC, master data, aset TIK, SPK & biaya, rekonsiliasi, cetak laporan', permissions: DEFAULT_PERMISSIONS_BY_ROLE.admin_subbagrenmin },
  { id_role: 2, kode: 'operator_teknisi', nama_role: 'Operator / Teknisi (Tekkom & Tekinfo)', akses: 'Verifikasi pinjam/mutasi, BAST digital, diagnosis tiket, Uji QC, BAST servis', permissions: DEFAULT_PERMISSIONS_BY_ROLE.operator_teknisi },
  { id_role: 3, kode: 'satker', nama_role: 'Satker / Personel Pengguna', akses: 'Lihat stok perangkat, ajukan pinjam/mutasi, lapor tiket gangguan, konfirmasi terima', permissions: DEFAULT_PERMISSIONS_BY_ROLE.satker },
  { id_role: 4, kode: 'pengawas_internal', nama_role: 'Pengawas Internal (Auditor)', akses: 'Pantau histori, eksekusi Engine K-Means (K=3), verifikasi alert & audit investigasi', permissions: DEFAULT_PERMISSIONS_BY_ROLE.pengawas_internal },
  { id_role: 5, kode: 'kabid_tik', nama_role: 'Kepala Bidang TIK (Pimpinan)', akses: 'Executive Early Warning Dashboard, tinjau rekomendasi audit, setujui laporan PDF', permissions: DEFAULT_PERMISSIONS_BY_ROLE.kabid_tik },
];

const INITIAL_USERS = [
  { _id: '1', nama: 'Admin Subbagrenmin', email: 'admin@admin.com', role: 'admin_subbagrenmin', status: 'Aktif' },
];

const AUDIT_LOGS = [
  { id: 1, waktu: '26/11/2026 09:50', user: 'admin@admin.com', aksi: 'Login Sistem', ip: '127.0.0.1' },
  { id: 2, waktu: '26/11/2026 09:55', user: 'admin@admin.com', aksi: 'Eksekusi K-Means Clustering (K=3)', ip: '127.0.0.1' },
];

export default function ManajemenUserPage() {
  const { dateFormat, formatDateTime } = useDate();
  const [users, setUsers] = useState(INITIAL_USERS);
  const [roles, setRoles] = useState(ROLES_DATA);
  const [personelList, setPersonelList] = useState([]);
  const [auditLogs, setAuditLogs] = useState(AUDIT_LOGS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form] = Form.useForm();
  const [roleForm] = Form.useForm();

  useEffect(() => {
    const loadUsersAndLogs = async () => {
      try {
        const res = await request.list({ entity: 'users' });
        if (res?.success && Array.isArray(res?.result) && res.result.length > 0) {
          setUsers(res.result);
        }
      } catch {
        // Fallback ke daftar lokal
      }
      try {
        const roleRes = await request.get({ entity: 'roles' });
        if (roleRes?.success && Array.isArray(roleRes?.result) && roleRes.result.length > 0) {
          setRoles(roleRes.result);
        }
      } catch {
        // Fallback ke ROLES_DATA lokal
      }
      try {
        const logRes = await request.get({ entity: 'logs' });
        if (logRes?.success && Array.isArray(logRes?.result)) {
          setAuditLogs(logRes.result);
        }
      } catch {
        // Fallback log lokal
      }
      try {
        const pRes = await request.list({ entity: 'personel', options: { page: 1, items: 100 } });
        if (pRes?.success && Array.isArray(pRes?.result)) {
          setPersonelList(pRes.result);
        }
      } catch {
        // ignore
      }
    };
    loadUsersAndLogs();
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ role: 'operator_teknisi', status: 'Aktif' });
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingUser(record);
    form.setFieldsValue({
      nama: record.nama,
      email: record.email,
      role: record.role,
      status: record.status,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSaveUser = async (values) => {
    const cleanEmail = String(values.email || '').trim().toLowerCase();
    const isDupLocal = users.some(
      (u) => String(u.email || '').trim().toLowerCase() === cleanEmail && (!editingUser || u._id !== editingUser._id)
    );
    if (isDupLocal) {
      form.setFields([{ name: 'email', errors: ['Email / username ini sudah terdaftar!'] }]);
      Modal.warning({
        title: 'Email / Username Duplikat',
        content: `Email "${cleanEmail}" sudah terdaftar pada sistem. Gunakan email dinas lain atau edit akun yang sudah ada.`,
        okText: 'Mengerti',
        centered: true,
      });
      return;
    }

    if (editingUser) {
      const res = await request.update({ entity: 'users', id: editingUser._id, jsonData: values });
      if (!res?.success) {
        form.setFields([{ name: 'email', errors: [res?.message || 'Gagal memperbarui pengguna'] }]);
        Modal.error({
          title: 'Gagal Memperbarui Pengguna',
          content: res?.message || 'Terjadi duplikasi atau kegagalan validasi di database.',
          okText: 'Tutup',
          centered: true,
        });
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u._id === editingUser._id ? { ...u, ...values, email: cleanEmail } : u))
      );
      message.success(`Data & role ${values.nama} berhasil diperbarui!`);
      setModalOpen(false);
    } else {
      const res = await request.create({ entity: 'users', jsonData: values });
      if (!res?.success) {
        form.setFields([{ name: 'email', errors: [res?.message || 'Email sudah terdaftar di database!'] }]);
        Modal.error({
          title: 'Gagal Menambahkan Pengguna',
          content: res?.message || 'Email / Username sudah terdaftar di database.',
          okText: 'Tutup',
          centered: true,
        });
        return;
      }
      const created = res?.result || { _id: String(Date.now()), ...values, email: cleanEmail };
      setUsers((prev) => [created, ...prev]);
      message.success(`Pengguna ${values.nama} berhasil ditambahkan!`);
      setModalOpen(false);
    }
  };

  const handleDeleteUser = async (id) => {
    const res = await request.delete({ entity: 'users', id });
    if (!res?.success) {
      Modal.error({
        title: 'Gagal Menghapus Pengguna',
        content: res?.message || 'Terjadi kesalahan saat menghapus pengguna dari database.',
        centered: true,
      });
      return;
    }
    setUsers((prev) => prev.filter((u) => u._id !== id));
    message.success('Pengguna berhasil dihapus.');
  };

  const items = [
    {
      key: 'users',
      label: (
        <span>
          <UserOutlined /> Daftar Pengguna
        </span>
      ),
      children: (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Tambah Pengguna & Role
            </Button>
          </div>
          <Table
            rowKey="_id"
            dataSource={users}
            columns={[
              { title: 'Nama Lengkap', dataIndex: 'nama' },
              { title: 'Email / Username', dataIndex: 'email' },
              {
                title: 'Peran (RBAC)',
                dataIndex: 'role',
                render: (r) => {
                  const info = ROLE_MAP[r] || { label: r, color: '#1d39c4' };
                  return <Tag color={info.color}>{info.label}</Tag>;
                },
              },
              {
                title: 'Status',
                dataIndex: 'status',
                render: (s) => <Tag color={s === 'Aktif' ? '#389e0d' : '#cf1322'}>{s}</Tag>,
              },
              {
                title: 'Aksi',
                key: 'action',
                render: (_, record) => (
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
                      Ubah Role
                    </Button>
                    {record.email !== 'admin@polda-diy.polri.go.id' && (
                      <Popconfirm title="Hapus pengguna ini?" onConfirm={() => handleDeleteUser(record._id)}>
                        <Button size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    )}
                  </Space>
                ),
              },
            ]}
            pagination={{ pageSize: 10 }}
          />
        </>
      ),
    },
    {
      key: 'roles',
      label: (
        <span>
          <SafetyOutlined /> 5 Peran RBAC
        </span>
      ),
      children: (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <span style={{ color: '#64748b', fontSize: 13 }}>
              Geser switch modul untuk mengatur hak akses tiap peran secara langsung, atau klik Edit untuk mengubah detail peran.
            </span>
            <Popconfirm
              title="Kembalikan hak akses RBAC ke pengaturan default awal?"
              onConfirm={async () => {
                const resetRoles = roles.map((r) => ({
                  ...r,
                  permissions: DEFAULT_PERMISSIONS_BY_ROLE[r.kode] || r.permissions,
                }));
                setRoles(resetRoles);
                try {
                  await Promise.all(
                    resetRoles.map((r) =>
                      request.patch({
                        entity: `roles/${r.id_role}`,
                        jsonData: { permissions: r.permissions },
                      })
                    )
                  );
                  message.success('Hak akses RBAC dikembalikan ke default');
                } catch {
                  message.warning('Reset lokal berhasil');
                }
              }}
            >
              <Button icon={<ReloadOutlined />}>Reset Default RBAC</Button>
            </Popconfirm>
          </div>
          <Table
            rowKey="id_role"
            dataSource={roles}
            scroll={{ x: 'max-content' }}
            columns={[
              { title: 'Level', dataIndex: 'id_role', width: 70 },
              {
                title: 'Nama Peran',
                dataIndex: 'nama_role',
                render: (t) => <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{t}</span>,
              },
              { title: 'Hak Akses & Segregation of Duties', dataIndex: 'akses', width: 280 },
              ...PERMISSION_MODULES.map((mod) => ({
                title: mod.label,
                key: mod.key,
                align: 'center',
                width: 110,
                render: (_, record) => (
                  <Switch
                    size="small"
                    checked={Boolean(record.permissions?.[mod.key])}
                    onChange={async (checked) => {
                      const nextPerms = { ...(record.permissions || {}), [mod.key]: checked };
                      setRoles((prev) =>
                        prev.map((r) => (r.id_role === record.id_role ? { ...r, permissions: nextPerms } : r))
                      );
                      try {
                        await request.patch({
                          entity: `roles/${record.id_role}`,
                          jsonData: { permissions: nextPerms },
                        });
                        message.success(`Akses ${mod.label} untuk ${record.nama_role} ${checked ? 'diaktifkan' : 'dinonaktifkan'}`);
                      } catch {
                        message.error('Gagal menyimpan perubahan RBAC ke server');
                      }
                    }}
                  />
                ),
              })),
              {
                title: 'Aksi',
                key: 'action',
                fixed: 'right',
                width: 90,
                render: (_, record) => (
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => {
                      setEditingRole(record);
                      roleForm.setFieldsValue({
                        nama_role: record.nama_role,
                        akses: record.akses,
                        permissions: record.permissions || {},
                      });
                      setRoleModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                ),
              },
            ]}
            pagination={false}
          />
        </>
      ),
    },
    {
      key: 'logs',
      label: (
        <span>
          <HistoryOutlined /> Audit Trail Sistem
        </span>
      ),
      children: (
        <Table
          rowKey="id"
          dataSource={auditLogs}
          columns={[
            {
              title: `Waktu (${dateFormat})`,
              dataIndex: 'created_at',
              render: (dt, record) => (dt ? formatDateTime(dt) : record.waktu),
            },
            { title: 'Pengguna', dataIndex: 'user' },
            { title: 'Aktivitas Sistem', dataIndex: 'aksi' },
            {
              title: 'IP Address',
              dataIndex: 'ip',
              render: (ip) => (ip === '::1' ? '127.0.0.1' : String(ip || '-').replace(/^::ffff:/i, '')),
            },
          ]}
          pagination={{ pageSize: 10 }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Card title="Manajemen User, RBAC (5 Peran) & Audit Trail" bordered={false} className="whiteBox shadow">
        <Tabs items={items} />
      </Card>

      <Modal
        title={editingUser ? `Ubah Data / Role - ${editingUser.nama}` : 'Tambah Pengguna Baru'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Simpan"
        cancelText="Batal"
      >
        <Form form={form} layout="vertical" onFinish={handleSaveUser}>
          {!editingUser && (
            <Form.Item label="Ambil dari Data Personel (Opsional)">
              <Select
                showSearch
                allowClear
                placeholder="Pilih personel dari database atau ketik manual di bawah..."
                filterOption={(input, option) =>
                  String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={personelList.map((p) => ({
                  value: p._id,
                  label: `${p.nama_lengkap}${p.pangkat ? ` (${p.pangkat})` : ''}${p.satker ? ` - ${p.satker}` : ''}`,
                }))}
                onChange={(pid) => {
                  const found = personelList.find((p) => p._id === pid);
                  if (!found) return;
                  const fullName = found.pangkat ? `${found.pangkat} ${found.nama_lengkap}` : found.nama_lengkap;
                  const currentEmail = form.getFieldValue('email');
                  const slug = String(found.nama_lengkap || '')
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '.')
                    .replace(/^\.+|\.+$/g, '');
                  form.setFieldsValue({
                    nama: fullName,
                    ...(currentEmail ? {} : { email: `${slug || 'personel'}@polda-diy.polri.go.id` }),
                  });
                }}
              />
            </Form.Item>
          )}
          <Form.Item name="nama" label="Nama Lengkap / Personel" rules={[{ required: true, message: 'Nama wajib diisi' }]}>
            <Input placeholder="Contoh: Bripka Andi Pratama" />
          </Form.Item>
          <Form.Item name="email" label="Email / Username Login" rules={[{ required: true, type: 'email', message: 'Email valid wajib diisi' }]}>
            <Input placeholder="contoh@polda-diy.polri.go.id" />
          </Form.Item>
          <Form.Item
            name="password"
            label={editingUser ? 'Password Baru (Kosongkan jika tidak diubah)' : 'Password Login'}
            rules={editingUser ? [] : [{ required: true, message: 'Password wajib diisi' }]}
          >
            <Input.Password placeholder="Minimal 6 karakter" />
          </Form.Item>
          <Form.Item name="role" label="Peran / Hak Akses (RBAC)" rules={[{ required: true }]}>
            <Select options={ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label }))} />
          </Form.Item>
          <Form.Item name="status" label="Status Akun" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'Aktif', label: 'Aktif' },
                { value: 'Nonaktif', label: 'Nonaktif' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Edit Peran & Hak Akses RBAC - ${editingRole?.nama_role || ''}`}
        open={roleModalOpen}
        onCancel={() => setRoleModalOpen(false)}
        onOk={() => roleForm.submit()}
        okText="Simpan Perubahan"
        cancelText="Batal"
      >
        <Form
          form={roleForm}
          layout="vertical"
          onFinish={async (values) => {
            if (!editingRole) return;
            try {
              const res = await request.patch({
                entity: `roles/${editingRole.id_role}`,
                jsonData: values,
              });
              const updated = res?.result || { ...editingRole, ...values };
              setRoles((prev) =>
                prev.map((r) => (r.id_role === editingRole.id_role ? { ...r, ...updated } : r))
              );
              message.success('Peran dan hak akses RBAC berhasil diperbarui');
              setRoleModalOpen(false);
            } catch {
              message.error('Gagal menyimpan peran RBAC');
            }
          }}
        >
          <Form.Item name="nama_role" label="Nama Peran" rules={[{ required: true, message: 'Nama peran wajib diisi' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="akses" label="Deskripsi Hak Akses & Segregation of Duties" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <div style={{ marginBottom: 8, fontWeight: 600 }}>Pengaturan Akses Modul (Switch):</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
            {PERMISSION_MODULES.map((mod) => (
              <Form.Item
                key={mod.key}
                name={['permissions', mod.key]}
                label={mod.label}
                valuePropName="checked"
                style={{ marginBottom: 8 }}
              >
                <Switch />
              </Form.Item>
            ))}
          </div>
        </Form>
      </Modal>
    </div>
  );
}
