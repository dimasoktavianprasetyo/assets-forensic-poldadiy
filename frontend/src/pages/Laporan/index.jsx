import { useState } from 'react';
import { Button, Card, Col, Modal, Row, Space, message } from 'antd';
import { EyeOutlined, FilePdfOutlined } from '@ant-design/icons';
import { API_BASE_URL } from '@/config/serverApiConfig';

const LAPORAN_LIST = [
  {
    jenis: 'inventaris-depresiasi',
    title: 'Laporan Inventaris & Depresiasi BMN',
    desc: 'Rekapitulasi aset TIK, nilai perolehan (Rp), penyusutan garis lurus, nilai buku, dan kondisi B/RR/RB.',
  },
  {
    jenis: 'sirkulasi-mutasi',
    title: 'Laporan Sirkulasi Peminjaman & Mutasi',
    desc: 'Riwayat BAST digital, peminjaman Satker, mutasi ruangan (DIR), dan keterlambatan pengembalian (X3).',
  },
  {
    jenis: 'pemeliharaan-qc',
    title: 'Laporan Pemeliharaan, SPK & Uji QC',
    desc: 'Rekap tiket kerusakan, perbaikan vendor, hasil uji kelayakan teknis (status_qc), dan biaya servis (Rp).',
  },
  {
    jenis: 'audit-kmeans',
    title: 'Laporan Audit K-Means & Early Warning Fraud',
    desc: 'Hasil klasterisasi K=3, kurva Elbow SSE, Silhouette Score, alert risiko Kuning/Merah, dan hasil audit investigasi.',
  },
  {
    jenis: 'rekonsiliasi-bar',
    title: 'Berita Acara Rekonsiliasi (BAR) & Stock Opname BMN',
    desc: 'Rekapitulasi periode stock opname, satuan kerja, hasil pemeriksaan sesuai/selisih, catatan auditor, dan detail rekonsiliasi BMN.',
  },
  {
    jenis: 'data-master',
    title: 'Laporan Data Master (Satker, Personel, Kategori & Vendor)',
    desc: 'Rekap data referensi Satuan Kerja, Personel (NRP), Kategori Aset BMN, dan Vendor Pelaksana rekanan BID TIK Polda DIY.',
  },
];

const SETTINGS_STORAGE_KEY = 'sim_aset_bid_tik_settings';

function buildLaporanUrl(jenis, isPreview = false, ts = '') {
  const params = new URLSearchParams();
  if (isPreview) params.set('preview', '1');
  if (ts) params.set('t', String(ts));
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}');
    if (saved.nama_instansi) params.set('instansi', saved.nama_instansi);
    if (saved.nama_satker) params.set('satker', saved.nama_satker);
    if (saved.alamat_markas) params.set('alamat', saved.alamat_markas);
    if (saved.jabatan_penandatangan) params.set('jabatan', saved.jabatan_penandatangan);
    if (saved.pangkat_kabid) params.set('pangkat', saved.pangkat_kabid);
    if (saved.nama_kabid || saved.nama_pangkat_kabid) {
      params.set('nama', saved.nama_kabid || saved.nama_pangkat_kabid);
    }
    if (saved.nrp_kabid) params.set('nrp', saved.nrp_kabid);
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  const qs = params.toString();
  return `${API_BASE_URL}laporan/pdf/${jenis}${qs ? `?${qs}` : ''}`;
}

export default function LaporanPage() {
  const [previewReport, setPreviewReport] = useState(null);

  const handleDownload = (jenis, title) => {
    message.info(`Menyiapkan ekspor PDF berkop BID TIK Polda DIY: ${title}`);
    window.open(buildLaporanUrl(jenis, false), '_blank');
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: 16 }}>Laporan PDF Resmi</h2>
      <Row gutter={[16, 16]}>
        {LAPORAN_LIST.map((lap) => (
          <Col xs={24} md={12} key={lap.jenis}>
            <Card title={lap.title} bordered={false} className="whiteBox shadow">
              <p style={{ minHeight: 44, color: '#555' }}>{lap.desc}</p>
              <Space wrap>
                <Button
                  icon={<EyeOutlined />}
                  onClick={() => setPreviewReport({ ...lap, ts: Date.now() })}
                >
                  Buka Laporan
                </Button>
                <Button
                  type="primary"
                  icon={<FilePdfOutlined />}
                  onClick={() => handleDownload(lap.jenis, lap.title)}
                >
                  Unduh Laporan PDF
                </Button>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal
        title={previewReport ? `Preview: ${previewReport.title}` : 'Preview Laporan'}
        open={Boolean(previewReport)}
        onCancel={() => setPreviewReport(null)}
        destroyOnClose
        width={980}
        footer={[
          <Button key="close" onClick={() => setPreviewReport(null)}>
            Tutup
          </Button>,
          <Button
            key="download"
            type="primary"
            icon={<FilePdfOutlined />}
            onClick={() => previewReport && handleDownload(previewReport.jenis, previewReport.title)}
          >
            Cetak / Unduh PDF
          </Button>,
        ]}
      >
        {previewReport && (
          <iframe
            key={`${previewReport.jenis}-${previewReport.ts}`}
            title={previewReport.title}
            src={buildLaporanUrl(previewReport.jenis, true, previewReport.ts)}
            style={{
              width: '100%',
              height: '68vh',
              border: '1px solid #e2e8f0',
              borderRadius: 6,
              background: '#fff',
            }}
          />
        )}
      </Modal>
    </div>
  );
}

