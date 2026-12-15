import { useEffect, useRef, useState } from 'react';
import { Button, Card, Progress, Select, Space, Switch, Tag, Tooltip } from 'antd';
import { API_BASE_URL } from '@/config/serverApiConfig';
import {
  CaretRightOutlined,
  PauseOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  SoundOutlined,
  ReloadOutlined,
  PlaySquareOutlined,
  BookOutlined,
  RightOutlined,
} from '@ant-design/icons';

const SCENES = [
  {
    id: 1,
    badge: 'Tahap 1 · Sumber Data Inventaris',
    title: 'Penggabungan 225 Unit Inventaris Bidang Teknologi Informasi dan Komunikasi Polda Daerah Istimewa Yogyakarta',
    narration:
      'Tahap pertama dimulai dari pengumpulan dua ratus dua puluh lima unit Barang Milik Negara, yang merupakan perangkat inventaris resmi milik negara pada Bidang Teknologi Informasi dan Komunikasi Polda Daerah Istimewa Yogyakarta. Sistem menggabungkan tiga sumber catatan sekaligus, yaitu data nilai buku perangkat berdasarkan Peraturan Menteri Keuangan Nomor seratus delapan puluh satu Tahun dua ribu enam belas yang merupakan aturan penyusutan nilai ekonomis aset setiap tahun, catatan riwayat biaya perbaikan, serta catatan lama hari peminjaman perangkat.',
    durationMs: 28000,
    glossary: [
      {
        term: 'Barang Milik Negara (BMN)',
        color: '#1d4ed8',
        desc: 'Perangkat inventaris resmi milik negara yang diperoleh dari anggaran pendapatan dan belanja negara.',
      },
      {
        term: 'Nilai Buku (PMK 181/2016)',
        color: '#0f766e',
        desc: 'Sisa nilai ekonomis wajar suatu perangkat setelah dikurangi penyusutan tahunan metode garis lurus sesuai Peraturan Menteri Keuangan Nomor 181 Tahun 2016.',
      },
    ],
  },
  {
    id: 2,
    badge: 'Tahap 2 · Seleksi 3 Variabel',
    title: 'Pembentukan Tiga Variabel Analisis (X1, X2, X3) & Studi Kasus Perangkat NVR',
    narration:
      'Tahap kedua, dari setiap perangkat diambil tiga angka utama. Variabel X1 adalah frekuensi perbaikan dalam satuan kali. Variabel X2 adalah rasio total biaya servis dibandingkan sisa nilai buku perangkat. Variabel X3 adalah durasi sirkulasi peminjaman keluar gudang dalam satuan hari. Sebagai contoh nyata, kita amati perangkat NVR atau Network Video Recorder, yang merupakan perangkat perekam utama untuk menyimpan video kamera pengawas jaringan dengan Nomor Urut Pendaftaran satu. Perangkat NVR ini tercatat sudah tiga kali diservis dengan total biaya sebelas juta dua ratus ribu rupiah, padahal sisa nilai bukunya tinggal enam juta dua ratus empat ribu rupiah, sehingga rasionya mencapai seratus delapan puluh koma lima persen, serta dipinjam selama enam puluh empat hari.',
    durationMs: 36000,
    glossary: [
      {
        term: 'NVR (Network Video Recorder)',
        color: '#cf1322',
        desc: 'Perangkat perekam utama berbasis jaringan komputer yang berfungsi menyimpan rekaman video dari kamera pengawas.',
      },
      {
        term: 'NUP (Nomor Urut Pendaftaran)',
        color: '#1d4ed8',
        desc: 'Nomor identitas unik untuk membedakan satu unit barang dengan unit lainnya meskipun merek dan tipenya sama.',
      },
    ],
  },
  {
    id: 3,
    badge: 'Tahap 3 · Normalisasi Min-Max',
    title: 'Penyeragaman Skala Angka ke Rentang [0, 1] dengan Normalisasi Min-Max',
    narration:
      'Tahap ketiga adalah prapemrosesan menggunakan Normalisasi Min-Max, yang merupakan metode matematika untuk menyeragamkan angka yang berbeda satuan ke dalam skala nol sampai satu. Mengapa harus diseragamkan? Karena tanpa normalisasi, angka puluhan seperti enam puluh empat hari pinjam akan mendominasi angka satuan seperti tiga kali servis. Dengan membagi selisih nilai terhadap batas acuan sepuluh ribu data historis, nilai mentah perangkat NVR tadi berubah menjadi nilai seragam: X1 sebesar nol koma tujuh lima nol, X2 sebesar nol koma lima delapan dua, dan X3 sebesar nol koma tujuh lima tiga.',
    durationMs: 31000,
    glossary: [
      {
        term: 'Normalisasi Min-Max',
        color: '#0f766e',
        desc: 'Teknik menyamakan rentang angka ke skala 0,000 sampai 1,000 dengan rumus (Nilai - Minimum) dibagi (Maksimum - Minimum) agar semua variabel setara.',
      },
      {
        term: 'Pembatasan Maksimum (Clipping 1,000)',
        color: '#d48806',
        desc: 'Penjaga batas atas pada angka 1,000 agar perangkat dengan rasio biaya ekstrem tidak merusak keseimbangan skala perhitungan.',
      },
    ],
  },
  {
    id: 4,
    badge: 'Tahap 4 · Pelatihan & Metode Elbow',
    title: 'Pelatihan 10.000 Data Historis & Penentuan Titik Siku Optimal (Metode Elbow)',
    narration:
      'Tahap keempat, algoritma K-Means bekerja dengan prinsip Unsupervised Learning, yang merupakan metode pembelajaran mesin tanpa label jawaban sehingga komputer mencari sendiri kemiripan pola dari sepuluh ribu data historis. Untuk menentukan jumlah kelompok terbaik, digunakan Metode Elbow atau metode siku berdasarkan nilai SSE, singkatan dari Sum of Squared Errors, yang merupakan total kuadrat jarak seluruh data ke pusat kelompoknya. Pada grafik terlihat penurunan nilai SSE paling tajam berhenti dan membentuk tekukan siku yang tegas pada K sama dengan tiga dengan nilai tiga ratus dua puluh enam koma enam empat.',
    durationMs: 33000,
    glossary: [
      {
        term: 'Unsupervised Learning',
        color: '#0f766e',
        desc: 'Metode kecerdasan buatan yang mengelompokkan data murni dari kemiripan pola angkanya tanpa diberi kunci jawaban terlebih dahulu.',
      },
      {
        term: 'Metode Elbow & SSE (Sum of Squared Errors)',
        color: '#1d4ed8',
        desc: 'Teknik mencari jumlah kelompok ideal dari titik tekukan siku kurva SSE, yaitu ukuran kerapatan jarak anggota terhadap pusat kelompoknya.',
      },
    ],
  },
  {
    id: 5,
    badge: 'Tahap 5 · Silhouette & 3 Centroid',
    title: 'Pengujian Ketegasan Kelompok (Koefisien Silhouette) & Pembentukan 3 Titik Pusat (Centroid)',
    narration:
      'Tahap kelima, ketepatan tiga kelompok tadi diuji kembali memakai Koefisien Silhouette, yang merupakan ukuran ketegasan pemisahan antar kelompok dengan skala minus satu sampai satu. Sistem memperoleh skor nol koma lima delapan empat, melampaui batas nol koma lima nol yang berarti struktur pemisahan kelompok tergolong kuat. Dari hasil pelatihan konvergen tersebut, terbentuk tiga Centroid, yang merupakan titik pusat rata-rata sebagai patokan masing-masing kelompok: Centroid satu untuk kondisi Normal di dekat titik nol, Centroid dua untuk tingkat Waspada di area menengah, dan Centroid tiga untuk tingkat Anomali di area nilai tinggi.',
    durationMs: 33000,
    glossary: [
      {
        term: 'Koefisien Silhouette (0,584)',
        color: '#389e0d',
        desc: 'Ukuran seberapa rapat suatu kelompok dan seberapa tegas terpisah dari kelompok lain; skor di atas 0,50 menandakan struktur klaster kuat.',
      },
      {
        term: 'Centroid (Titik Pusat Klaster)',
        color: '#d48806',
        desc: 'Koordinat rata-rata tiga dimensi [X1, X2, X3] yang menjadi pusat acuan untuk menarik anggota data terdekat ke dalam kelompoknya.',
      },
    ],
  },
  {
    id: 6,
    badge: 'Tahap 6 · Jarak Euclidean',
    title: 'Perhitungan Jarak Garis Lurus (Euclidean) Perangkat Menuju Tiga Centroid',
    narration:
      'Tahap keenam, setiap perangkat di Bidang Teknologi Informasi dan Komunikasi Polda Daerah Istimewa Yogyakarta diukur jaraknya menuju ketiga titik pusat menggunakan Jarak Euclidean, yang merupakan rumus jarak garis lurus terpendek antara dua titik dalam ruang tiga dimensi. Mari kita bandingkan dua perangkat nyata. Pada perangkat perekam NVR, jarak ke pusat Normal tercatat satu koma nol enam tujuh, jarak ke pusat Waspada nol koma enam empat enam, sedangkan jarak ke pusat Anomali paling dekat yaitu hanya nol koma dua tiga enam, sehingga NVR resmi masuk Kelompok Tiga atau Anomali. Sebaliknya, layar monitor Display lima puluh lima inci Hawkeye paling dekat ke pusat Normal dengan jarak nol koma satu lima dua, sehingga masuk Kelompok Satu atau Normal.',
    durationMs: 38000,
    glossary: [
      {
        term: 'Jarak Euclidean (Euclidean Distance)',
        color: '#1d4ed8',
        desc: 'Perhitungan jarak garis lurus terpendek menggunakan akar kuadrat dari jumlah selisih kuadrat ketiga variabel: √(ΔX1² + ΔX2² + ΔX3²).',
      },
      {
        term: 'Aturan Jarak Terdekat (Nearest Centroid)',
        color: '#cf1322',
        desc: 'Prinsip utama K-Means: suatu perangkat otomatis menjadi anggota dari kelompok mana pun yang memiliki nilai jarak Euclidean paling kecil.',
      },
    ],
  },
  {
    id: 7,
    badge: 'Tahap 7 · Pemetaan & Peringatan Dini',
    title: 'Hasil Pengelompokan 225 Unit Aset & Peringatan Dini untuk Audit Investigasi',
    narration:
      'Tahap ketujuh, setelah seluruh dua ratus dua puluh lima perangkat dihitung jaraknya, diperoleh dua ratus dua puluh unit dalam kondisi Normal atau sembilan puluh tujuh koma tujuh delapan persen. Dua unit masuk kelompok Waspada yaitu radio komunikasi portabel dan Duplexer yang merupakan perangkat pemisah sinyal pemancar radio. Tiga unit masuk kelompok Anomali yang mengindikasikan potensi Fraud, yang merupakan ketidakwajaran atau penyimpangan biaya perbaikan karena melampaui seratus delapan puluh hingga tujuh ratus enam puluh empat persen nilai bukunya. Ketiga unit tersebut adalah perekam NVR, kamera pengawas putar CCTV PTZ, dan pembagi jaringan luar ruangan Access Switch Outdoor. Kelima perangkat berisiko ini otomatis masuk ke halaman Peringatan Dini untuk diperiksa fisik serta dokumen Surat Perintah Kerja bengkelnya oleh pengawas internal.',
    durationMs: 42000,
    glossary: [
      {
        term: 'Indikasi Fraud & Peringatan Dini',
        color: '#cf1322',
        desc: 'Tanda bahaya dini atas biaya perbaikan yang melampaui nilai sisa aset, guna mencegah pemborosan, servis fiktif, atau penggelembungan harga.',
      },
      {
        term: 'SPK (Surat Perintah Kerja)',
        color: '#d48806',
        desc: 'Dokumen kontrak kerja resmi penunjukan vendor atau rekanan teknisi yang wajib diperiksa kesesuaiannya saat dilakukan audit investigasi.',
      },
    ],
  },
  {
    id: 8,
    badge: 'Tahap 8 · Validasi Silang Ilmiah',
    title: 'Pembuktian Akurasi Komputasi Sistem Web dengan Perangkat Lunak Statistik IBM SPSS',
    narration:
      'Tahap kedelapan sekaligus penutup, untuk membuktikan bahwa perhitungan mesin Python pada sistem web ini bebas dari kesalahan rumus, dilakukan Validasi Silang, yang merupakan pengujian perbandingan hasil terhadap IBM SPSS Statistics yaitu perangkat lunak analisis statistik standar internasional. Pada pengujian seluruh sepuluh ribu data, pembagian anggota di ketiga kelompok terbukti seratus persen identik tanpa satu pun perbedaan, dengan selisih rata-rata jarak nol koma nol nol nol nol. Hasil uji ANOVA atau Analysis of Variance, yang merupakan uji pembuktian perbedaan rata-rata antar kelompok, juga menghasilkan nilai signifikansi nol koma nol nol nol, membuktikan sistem ini akurat secara ilmiah dan siap digunakan oleh pimpinan.',
    durationMs: 38000,
    glossary: [
      {
        term: 'Validasi Silang & IBM SPSS Statistics',
        color: '#0f766e',
        desc: 'Pengujian kecocokan hasil perhitungan sistem terhadap perangkat lunak statistik rujukan akademis internasional dengan hasil 10.000/10.000 cocok.',
      },
      {
        term: 'Uji ANOVA (Analysis of Variance)',
        color: '#1d4ed8',
        desc: 'Uji statistik yang membuktikan bahwa perbedaan karakteristik antara kelompok Normal, Waspada, dan Anomali benar-benar nyata (Sig. 0,000).',
      },
    ],
  },
];

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Abaikan jika browser memblokir AudioContext
  }
}

export default function KMeansExplainerPlayer() {
  const [expanded, setExpanded] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speed, setSpeed] = useState(1.15);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const scene = SCENES[sceneIdx];

  const handleToggleExpand = () => {
    setExpanded((prev) => {
      if (prev && playing) {
        setPlaying(false);
      }
      return !prev;
    });
  };

  const stopAudioAndSpeech = () => {
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
  };

  const advanceNext = () => {
    setSceneIdx((prev) => {
      if (prev < SCENES.length - 1) return prev + 1;
      setPlaying(false);
      return prev;
    });
  };

  const playVoiceFallback = (idx, rateVal) => {
    try {
      if (!window.speechSynthesis) return;
      const utter = new SpeechSynthesisUtterance(SCENES[idx].narration);
      const voices = window.speechSynthesis.getVoices();
      const idVoice =
        voices.find((v) => v.lang?.toLowerCase() === 'id-id') ||
        voices.find((v) => v.lang?.toLowerCase().startsWith('id')) ||
        voices.find((v) => /indonesia/i.test(v.name || ''));
      if (idVoice) utter.voice = idVoice;
      utter.lang = 'id-ID';
      utter.rate = rateVal || 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    stopAudioAndSpeech();
    if (!playing) return undefined;

    playSoftChime();

    if (voiceOn) {
      try {
        const audio = new Audio(`${API_BASE_URL}tts?q=${encodeURIComponent(scene.narration)}`);
        audio.playbackRate = speed;
        audioRef.current = audio;
        audio.onended = () => {
          advanceNext();
        };
        audio.onerror = () => {
          playVoiceFallback(sceneIdx, speed);
          timerRef.current = setTimeout(advanceNext, Math.round(scene.durationMs / speed));
        };
        audio.play().catch(() => {
          playVoiceFallback(sceneIdx, speed);
          timerRef.current = setTimeout(advanceNext, Math.round(scene.durationMs / speed));
        });
      } catch {
        playVoiceFallback(sceneIdx, speed);
        timerRef.current = setTimeout(advanceNext, Math.round(scene.durationMs / speed));
      }
    } else {
      timerRef.current = setTimeout(advanceNext, 9000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopAudioAndSpeech();
    };
  }, [playing, sceneIdx, voiceOn]);

  useEffect(() => () => stopAudioAndSpeech(), []);

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
      stopAudioAndSpeech();
    } else {
      if (sceneIdx === SCENES.length - 1) setSceneIdx(0);
      setPlaying(true);
    }
  };

  const goToScene = (idx) => {
    const clamped = Math.max(0, Math.min(SCENES.length - 1, idx));
    setSceneIdx(clamped);
  };

  return (
    <Card
      title={
        <div
          onClick={handleToggleExpand}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none', width: '100%' }}
        >
          <RightOutlined
            style={{
              fontSize: 12,
              color: '#0f766e',
              transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <PlaySquareOutlined style={{ color: '#0f766e' }} />
          <span>Edukasi Interaktif: Alur Lengkap Perhitungan K-Means &amp; Penjelasan Istilah</span>
        </div>
      }
      extra={
        expanded ? (
          <Space size={12} wrap onClick={(e) => e.stopPropagation()}>
            <Space size={6}>
              <span style={{ fontSize: 12.5, color: '#334155', fontWeight: 600 }}>Kecepatan:</span>
              <Select
                size="small"
                value={speed}
                onChange={setSpeed}
                style={{ width: 78 }}
                options={[
                  { value: 1.15, label: '1.15x' },
                  { value: 1.25, label: '1.25x' },
                ]}
              />
            </Space>
            <Space size={6}>
              <SoundOutlined style={{ color: voiceOn ? '#0f766e' : '#64748b' }} />
              <span style={{ fontSize: 12.5, color: '#334155', fontWeight: 600 }}>Suara Narasi</span>
              <Switch size="small" checked={voiceOn} onChange={setVoiceOn} />
            </Space>
            <Button type="link" size="small" onClick={handleToggleExpand} style={{ color: '#64748b', padding: 0, fontWeight: 600 }}>
              Tutup
            </Button>
          </Space>
        ) : (
          <Button type="link" size="small" onClick={handleToggleExpand} style={{ color: '#0f766e', padding: 0, fontWeight: 600 }}>
            Buka Materi
          </Button>
        )
      }
      bordered={false}
      className="whiteBox shadow"
      style={{ marginBottom: 16 }}
      styles={{
        header: {
          borderBottom: expanded ? '1px solid #f0f0f0' : 'none',
          transition: 'border-color 0.3s ease',
        },
        body: { padding: 0 },
      }}
    >
      <style>{`
        @keyframes eduFadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes eduPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes eduDash {
          to { stroke-dashoffset: -24; }
        }
        .edu-anim { animation: eduFadeUp 0.5s ease-out both; }
        .edu-pulse { transform-box: fill-box; transform-origin: center; animation: eduPulse 2.1s ease-in-out infinite; }
        .edu-flow { stroke-dasharray: 7 6; animation: eduDash 1.1s linear infinite; }
        .edu-accordion {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 0.44s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.34s ease;
        }
        .edu-accordion.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .edu-accordion-inner {
          overflow: hidden;
          min-height: 0;
        }
        .edu-accordion-content {
          padding: 20px 24px 22px;
          transform: translateY(-10px);
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .edu-accordion.is-open .edu-accordion-content {
          transform: translateY(0);
        }
      `}</style>

      <div className={`edu-accordion ${expanded ? 'is-open' : ''}`}>
        <div className="edu-accordion-inner">
          <div className="edu-accordion-content">
            {/* Main Stage */}
      <div
        style={{
          background: '#f1f5f9',
          border: '2px solid #0f172a',
          borderRadius: 10,
          overflow: 'hidden',
        }}
      >
        {/* Solid Top Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            padding: '11px 16px',
            background: '#0f172a',
            color: '#ffffff',
          }}
        >
          <Space wrap>
            <Tag color="#0f766e" style={{ margin: 0, fontWeight: 700, fontSize: 12.5, border: 'none' }}>
              {scene.badge}
            </Tag>
            <span style={{ fontWeight: 700, fontSize: 13.5, color: '#ffffff' }}>{scene.title}</span>
          </Space>
          <Tag color="#1d4ed8" style={{ margin: 0, fontWeight: 700, border: 'none' }}>
            Tahap {sceneIdx + 1} dari {SCENES.length}
          </Tag>
        </div>

        {/* Animated SVG Canvas (Solid Colors Only) */}
        <svg viewBox="0 0 960 370" style={{ width: '100%', maxHeight: 370, display: 'block', background: '#f8fafc' }}>
          {/* TAHAP 1: SUMBER DATA */}
          {sceneIdx === 0 && (
            <g className="edu-anim">
              <rect x="35" y="18" width="890" height="40" rx="8" fill="#0f172a" />
              <text x="480" y="43" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#ffffff">
                Bidang Teknologi Informasi dan Komunikasi Polda Daerah Istimewa Yogyakarta · Integrasi 3 Sumber Catatan Resmi
              </text>

              {[
                {
                  y: 76,
                  head: '1. Data Inventaris Barang Milik Negara',
                  body1: '225 Unit Perangkat Aktif Operasional',
                  body2: 'Nilai Buku (Penyusutan Garis Lurus PMK 181/2016)',
                  c: '#1d4ed8',
                },
                {
                  y: 174,
                  head: '2. Catatan Pemeliharaan & Perbaikan',
                  body1: 'Riwayat Kerusakan & Surat Perintah Kerja',
                  body2: 'Jumlah Servis (Kali) & Akumulasi Biaya (Rupiah)',
                  c: '#d48806',
                },
                {
                  y: 272,
                  head: '3. Catatan Sirkulasi Peminjaman Dinas',
                  body1: 'Berita Acara Serah Terima Peminjaman',
                  body2: 'Akumulasi Lama Hari Perangkat di Luar Gudang',
                  c: '#0f766e',
                },
              ].map((b, i) => (
                <g key={i}>
                  <rect x="35" y={b.y} width="320" height="80" rx="8" fill="#ffffff" stroke={b.c} strokeWidth="2.5" />
                  <rect x="35" y={b.y} width="320" height="26" rx="6" fill={b.c} />
                  <text x="50" y={b.y + 18} fontSize="12" fontWeight="700" fill="#ffffff">
                    {b.head}
                  </text>
                  <text x="50" y={b.y + 47} fontSize="12.5" fontWeight="700" fill="#0f172a">
                    {b.body1}
                  </text>
                  <text x="50" y={b.y + 67} fontSize="11.5" fill="#334155">
                    {b.body2}
                  </text>
                  <path d={`M 355 ${b.y + 40} L 450 214`} stroke={b.c} strokeWidth="3" className="edu-flow" />
                </g>
              ))}

              {/* Center Integration Engine */}
              <rect x="450" y="148" width="165" height="132" rx="12" fill="#0f172a" className="edu-pulse" />
              <text x="532" y="188" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
                Penggabungan
              </text>
              <text x="532" y="210" textAnchor="middle" fontSize="13" fontWeight="700" fill="#38bdf8">
                Basis Data Terpadu
              </text>
              <rect x="472" y="226" width="120" height="32" rx="6" fill="#0f766e" />
              <text x="532" y="247" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#ffffff">
                225 Baris Aset
              </text>

              <path d="M 615 214 L 665 214" stroke="#0f766e" strokeWidth="3.5" className="edu-flow" />

              {/* Right Result Card */}
              <rect x="665" y="88" width="260" height="252" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="2.5" />
              <rect x="665" y="88" width="260" height="34" rx="8" fill="#0f766e" />
              <text x="795" y="110" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffffff">
                Tabel Siap Olah (225 Unit)
              </text>
              <text x="683" y="148" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • Identitas &amp; Kode Barang
              </text>
              <text x="683" y="176" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • Harga Perolehan &amp; Nilai Buku
              </text>
              <text x="683" y="204" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • X1: Frekuensi Servis (Kali)
              </text>
              <text x="683" y="232" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • X2: Rasio Biaya / Nilai Buku
              </text>
              <text x="683" y="260" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • X3: Durasi Pinjam (Hari)
              </text>
              <rect x="683" y="282" width="224" height="40" rx="6" fill="#0f172a" />
              <text x="795" y="300" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                222 Unit Kondisi Baik
              </text>
              <text x="795" y="315" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fbbf24">
                3 Unit Rusak Ringan (Dalam Servis)
              </text>
            </g>
          )}

          {/* TAHAP 2: SELEKSI 3 VARIABEL & STUDI KASUS NVR vs MONITOR */}
          {sceneIdx === 1 && (
            <g className="edu-anim">
              {/* 3 Variable Definition Pills */}
              {[
                { x: 35, code: 'Variabel X1', name: 'Frekuensi Perbaikan', desc: 'Berapa kali unit diservis', c: '#1d4ed8' },
                { x: 335, code: 'Variabel X2', name: 'Rasio Biaya thd. Nilai Buku', desc: 'Total Biaya Servis ÷ Sisa Nilai Buku', c: '#d48806' },
                { x: 635, code: 'Variabel X3', name: 'Durasi Sirkulasi Dinas', desc: 'Total hari dipinjam keluar gudang', c: '#0f766e' },
              ].map((v, i) => (
                <g key={i}>
                  <rect x={v.x} y="18" width="290" height="78" rx="8" fill={v.c} />
                  <text x={v.x + 16} y="42" fontSize="12" fontWeight="800" fill="#ffffff">
                    {v.code} · {v.name}
                  </text>
                  <text x={v.x + 16} y="66" fontSize="12" fill="#ffffff">
                    {v.desc}
                  </text>
                </g>
              ))}

              {/* Case Study 1: NVR (High Risk Example) */}
              <rect x="35" y="114" width="435" height="236" rx="10" fill="#ffffff" stroke="#cf1322" strokeWidth="2.5" />
              <rect x="35" y="114" width="435" height="38" rx="8" fill="#cf1322" />
              <text x="53" y="138" fontSize="13" fontWeight="800" fill="#ffffff">
                Sampel A: 3100102005-NUP1 · NVR (Perekam Kamera Jaringan)
              </text>
              <text x="53" y="175" fontSize="12.5" fill="#334155">
                Harga Perolehan: <tspan fontWeight="700" fill="#0f172a">Rp 11.650.000</tspan> | Sisa Nilai Buku:{' '}
                <tspan fontWeight="700" fill="#0f172a">Rp 6.204.355</tspan>
              </text>
              <text x="53" y="203" fontSize="13" fontWeight="700" fill="#0f172a">
                • X1 (Frekuensi Perbaikan): 3 kali servis berulang
              </text>
              <text x="53" y="231" fontSize="13" fontWeight="700" fill="#cf1322">
                • X2 (Rasio Biaya): Rp 11.200.000 ÷ Rp 6.204.355 = 1,8050 (180,5%)
              </text>
              <text x="53" y="259" fontSize="13" fontWeight="700" fill="#0f172a">
                • X3 (Durasi Sirkulasi): 64 hari dipinjam keluar gudang
              </text>
              <rect x="53" y="285" width="398" height="44" rx="8" fill="#0f172a" />
              <text x="252" y="312" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
                Vektor Angka Mentah NVR = [ 3  ;  1,8050  ;  64 ]
              </text>

              {/* Case Study 2: Display 55" Hawkeye (Normal Example) */}
              <rect x="490" y="114" width="435" height="236" rx="10" fill="#ffffff" stroke="#389e0d" strokeWidth="2.5" />
              <rect x="490" y="114" width="435" height="38" rx="8" fill="#389e0d" />
              <text x="508" y="138" fontSize="13" fontWeight="800" fill="#ffffff">
                Sampel B: 3100102001-NUP1 · Display 55&quot; Hawkeye (Layar Pantau)
              </text>
              <text x="508" y="175" fontSize="12.5" fill="#334155">
                Harga Perolehan: <tspan fontWeight="700" fill="#0f172a">Rp 23.000.000</tspan> | Sisa Nilai Buku:{' '}
                <tspan fontWeight="700" fill="#0f172a">Rp 12.248.933</tspan>
              </text>
              <text x="508" y="203" fontSize="13" fontWeight="700" fill="#0f172a">
                • X1 (Frekuensi Perbaikan): 1 kali perawatan ringan
              </text>
              <text x="508" y="231" fontSize="13" fontWeight="700" fill="#389e0d">
                • X2 (Rasio Biaya): Rp 1.200.000 ÷ Rp 12.248.933 = 0,0980 (9,8%)
              </text>
              <text x="508" y="259" fontSize="13" fontWeight="700" fill="#0f172a">
                • X3 (Durasi Sirkulasi): 0 hari (terpasang tetap di ruang kendali)
              </text>
              <rect x="508" y="285" width="398" height="44" rx="8" fill="#0f172a" />
              <text x="707" y="312" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
                Vektor Angka Mentah Layar Display = [ 1  ;  0,0980  ;  0 ]
              </text>
            </g>
          )}

          {/* TAHAP 3: NORMALISASI MIN-MAX */}
          {sceneIdx === 2 && (
            <g className="edu-anim">
              <rect x="35" y="18" width="890" height="48" rx="8" fill="#0f172a" />
              <text x="480" y="47" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#ffffff">
                Rumus Normalisasi Min-Max: Nilai_Baru = (Nilai_Asli − Batas_Minimum) ÷ (Batas_Maksimum − Batas_Minimum)
              </text>

              {[
                {
                  y: 84,
                  label: 'X1 · Frekuensi Perbaikan NVR',
                  calc: '(3 − 0) ÷ (4 − 0) = 3 ÷ 4',
                  norm: '0,750',
                  w: 285,
                  c: '#1d4ed8',
                },
                {
                  y: 168,
                  label: 'X2 · Rasio Biaya thd. Nilai Buku NVR',
                  calc: '(1,8050 − 0) ÷ (3,10 − 0) = 1,805 ÷ 3,1',
                  norm: '0,582',
                  w: 221,
                  c: '#d48806',
                },
                {
                  y: 252,
                  label: 'X3 · Durasi Sirkulasi Pinjam NVR',
                  calc: '(64 − 0) ÷ (85 − 0) = 64 ÷ 85',
                  norm: '0,753',
                  w: 286,
                  c: '#cf1322',
                },
              ].map((row, idx) => (
                <g key={idx}>
                  <rect x="35" y={row.y} width="335" height="66" rx="8" fill="#ffffff" stroke={row.c} strokeWidth="2" />
                  <text x="52" y={row.y + 25} fontSize="13" fontWeight="800" fill="#0f172a">
                    {row.label}
                  </text>
                  <text x="52" y={row.y + 48} fontSize="12" fontWeight="600" fill="#334155">
                    Hitungan: {row.calc}
                  </text>

                  <path d={`M 370 ${row.y + 33} L 430 ${row.y + 33}`} stroke={row.c} strokeWidth="3" className="edu-flow" />

                  <rect x="430" y={row.y} width="495" height="66" rx="8" fill="#ffffff" stroke={row.c} strokeWidth="2" />
                  <text x="450" y={row.y + 22} fontSize="11.5" fontWeight="700" fill="#475569">
                    Skala Seragam [0,000 s.d. 1,000]:
                  </text>
                  <rect x="450" y={row.y + 32} width="380" height="18" rx="9" fill="#cbd5e1" />
                  <rect x="450" y={row.y + 32} width={row.w} height="18" rx="9" fill={row.c} />
                  <rect x="842" y={row.y + 18} width="68" height="34" rx="6" fill={row.c} />
                  <text x="876" y={row.y + 40} textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
                    {row.norm}
                  </text>
                </g>
              ))}

              <rect x="35" y="330" width="890" height="28" rx="6" fill="#0f766e" />
              <text x="480" y="349" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">
                Hasil Setara: NVR [3 ; 1,805 ; 64] → [0,750 ; 0,582 ; 0,753]   |   Layar Display [1 ; 0,098 ; 0] → [0,250 ; 0,032 ; 0,000]
              </text>
            </g>
          )}

          {/* TAHAP 4: PELATIHAN 10.000 DATA & METODE ELBOW */}
          {sceneIdx === 3 && (
            <g className="edu-anim">
              <rect x="35" y="24" width="555" height="322" rx="10" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <rect x="35" y="24" width="555" height="36" rx="8" fill="#0f172a" />
              <text x="55" y="47" fontSize="13" fontWeight="800" fill="#ffffff">
                Kurva Metode Elbow (Penurunan Nilai SSE pada K = 1 s.d. K = 8)
              </text>

              <line x1="90" y1="300" x2="555" y2="300" stroke="#334155" strokeWidth="2" />
              <line x1="90" y1="85" x2="90" y2="300" stroke="#334155" strokeWidth="2" />
              <text x="52" y="195" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155" transform="rotate(-90 52 195)">
                Nilai SSE (Kerapatan)
              </text>

              <polyline
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="4"
                points="118,98 180,178 242,244 304,261 366,271 428,278 490,283 542,286"
              />
              {[
                { x: 118, y: 98, k: 'K=1' },
                { x: 180, y: 178, k: 'K=2' },
                { x: 242, y: 244, k: 'K=3', opt: true },
                { x: 304, y: 261, k: 'K=4' },
                { x: 366, y: 271, k: 'K=5' },
                { x: 428, y: 278, k: 'K=6' },
                { x: 490, y: 283, k: 'K=7' },
                { x: 542, y: 286, k: 'K=8' },
              ].map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.opt ? 10 : 5.5}
                    fill={pt.opt ? '#cf1322' : '#1d4ed8'}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    className={pt.opt ? 'edu-pulse' : undefined}
                  />
                  <text
                    x={pt.x}
                    y="322"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={pt.opt ? '800' : '600'}
                    fill={pt.opt ? '#cf1322' : '#334155'}
                  >
                    {pt.k}
                  </text>
                </g>
              ))}

              {/* Solid Callout Badge on Elbow */}
              <rect x="210" y="180" width="215" height="36" rx="6" fill="#cf1322" />
              <text x="317" y="203" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                Titik Siku Optimal: K = 3 (SSE 326,64)
              </text>

              {/* Right Explanation Cards */}
              <rect x="610" y="24" width="315" height="98" rx="10" fill="#0f172a" />
              <text x="628" y="52" fontSize="12.5" fontWeight="700" fill="#38bdf8">
                Basis Pelatihan Tanpa Label
              </text>
              <text x="628" y="82" fontSize="22" fontWeight="800" fill="#ffffff">
                10.000 Data Historis
              </text>
              <text x="628" y="106" fontSize="11.5" fill="#e2e8f0">
                Mencari pola alami tanpa kunci jawaban
              </text>

              <rect x="610" y="136" width="315" height="98" rx="10" fill="#1d4ed8" />
              <text x="628" y="164" fontSize="12.5" fontWeight="700" fill="#ffffff">
                Nilai SSE pada Titik Siku K = 3
              </text>
              <text x="628" y="196" fontSize="24" fontWeight="800" fill="#ffffff">
                SSE = 326,64
              </text>
              <text x="628" y="218" fontSize="11.5" fill="#ffffff">
                Setelah K=3 kurva melandai (tidak efisien dipecah)
              </text>

              <rect x="610" y="248" width="315" height="98" rx="10" fill="#0f766e" />
              <text x="628" y="276" fontSize="12.5" fontWeight="700" fill="#ffffff">
                Kesimpulan Jumlah Kelompok
              </text>
              <text x="628" y="308" fontSize="22" fontWeight="800" fill="#ffffff">
                3 Kelompok Risiko
              </text>
              <text x="628" y="330" fontSize="11.5" fill="#ffffff">
                1. Normal · 2. Waspada · 3. Anomali
              </text>
            </g>
          )}

          {/* TAHAP 5: SILHOUETTE & 3 TITIK PUSAT (CENTROID) */}
          {sceneIdx === 4 && (
            <g className="edu-anim">
              {/* Top Silhouette Meter */}
              <rect x="35" y="18" width="890" height="78" rx="10" fill="#0f172a" />
              <text x="55" y="44" fontSize="13.5" fontWeight="800" fill="#ffffff">
                Uji Ketegasan Kelompok · Koefisien Silhouette = 0,584 (Struktur Kuat karena &gt; 0,50)
              </text>
              <rect x="55" y="56" width="640" height="20" rx="10" fill="#334155" />
              <rect x="55" y="56" width="507" height="20" rx="10" fill="#389e0d" />
              <text x="715" y="71" fontSize="14" fontWeight="800" fill="#4ade80">
                Skor: 0,584 / 1,000
              </text>

              {/* 3 Solid Centroid Cards */}
              {[
                {
                  x: 35,
                  title: 'Centroid 1 · Kelompok Normal',
                  sub: 'Dekat titik nol (jarak origin 0,163)',
                  x1: 'X1 Pusat = 0,1317',
                  x2: 'X2 Pusat = 0,0147',
                  x3: 'X3 Pusat = 0,0947',
                  foot: 'Mewakili perangkat sehat & biaya wajar',
                  c: '#389e0d',
                },
                {
                  x: 335,
                  title: 'Centroid 2 · Kelompok Waspada',
                  sub: 'Area menengah (jarak origin 0,581)',
                  x1: 'X1 Pusat = 0,3608',
                  x2: 'X2 Pusat = 0,3484',
                  x3: 'X3 Pusat = 0,2930',
                  foot: 'Mewakili perangkat mulai naik biaya servis',
                  c: '#d48806',
                },
                {
                  x: 635,
                  title: 'Centroid 3 · Kelompok Anomali',
                  sub: 'Area ekstrem tinggi (jarak origin 1,316)',
                  x1: 'X1 Pusat = 0,7915',
                  x2: 'X2 Pusat = 0,8018',
                  x3: 'X3 Pusat = 0,6784',
                  foot: 'Mewakili servis berulang & biaya tak wajar',
                  c: '#cf1322',
                },
              ].map((ct, idx) => (
                <g key={idx}>
                  <rect x={ct.x} y="114" width="290" height="236" rx="12" fill={ct.c} />
                  <text x={ct.x + 18} y="144" fontSize="14.5" fontWeight="800" fill="#ffffff">
                    {ct.title}
                  </text>
                  <text x={ct.x + 18} y="165" fontSize="11.5" fontWeight="600" fill="#ffffff">
                    {ct.sub}
                  </text>
                  <rect x={ct.x + 18} y="182" width="254" height="106" rx="8" fill="#0f172a" />
                  <text x={ct.x + 34} y="210" fontSize="13.5" fontWeight="700" fill="#ffffff">
                    • {ct.x1}
                  </text>
                  <text x={ct.x + 34} y="240" fontSize="13.5" fontWeight="700" fill="#ffffff">
                    • {ct.x2}
                  </text>
                  <text x={ct.x + 34} y="270" fontSize="13.5" fontWeight="700" fill="#ffffff">
                    • {ct.x3}
                  </text>
                  <text x={ct.x + 18} y="322" fontSize="12" fontWeight="700" fill="#ffffff">
                    {ct.foot}
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* TAHAP 6: PERHITUNGAN JARAK EUCLIDEAN */}
          {sceneIdx === 5 && (
            <g className="edu-anim">
              {/* Target Asset Node */}
              <rect x="35" y="72" width="230" height="156" rx="10" fill="#0f172a" />
              <text x="150" y="102" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#38bdf8">
                Perangkat Uji: Perekam NVR
              </text>
              <text x="150" y="124" textAnchor="middle" fontSize="11.5" fill="#ffffff">
                Kode: 3100102005-NUP1
              </text>
              <rect x="48" y="138" width="204" height="36" rx="6" fill="#1d4ed8" />
              <text x="150" y="161" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffffff">
                [ 0,750 ; 0,582 ; 0,753 ]
              </text>
              <text x="150" y="204" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#cbd5e1">
                d = √(ΔX1² + ΔX2² + ΔX3²)
              </text>

              {/* 3 Centroid Distance Comparisons */}
              {[
                {
                  y: 22,
                  name: 'Ke Centroid 1 · Normal [0,132 ; 0,015 ; 0,095]',
                  math: '√((0,750−0,132)² + (0,582−0,015)² + (0,753−0,095)²)',
                  dist: 'd1 = 1,067',
                  c: '#389e0d',
                  win: false,
                },
                {
                  y: 118,
                  name: 'Ke Centroid 2 · Waspada [0,361 ; 0,348 ; 0,293]',
                  math: '√((0,750−0,361)² + (0,582−0,348)² + (0,753−0,293)²)',
                  dist: 'd2 = 0,646',
                  c: '#d48806',
                  win: false,
                },
                {
                  y: 214,
                  name: 'Ke Centroid 3 · Anomali [0,792 ; 0,802 ; 0,678]',
                  math: '√((0,750−0,792)² + (0,582−0,802)² + (0,753−0,678)²)',
                  dist: 'd3 = 0,236 (TERDEKAT)',
                  c: '#cf1322',
                  win: true,
                },
              ].map((ct, idx) => (
                <g key={idx}>
                  <path
                    d={`M 265 150 L 340 ${ct.y + 40}`}
                    stroke={ct.c}
                    strokeWidth={ct.win ? 4 : 2.5}
                    className={ct.win ? 'edu-flow' : undefined}
                    strokeDasharray={ct.win ? undefined : '5 5'}
                  />
                  <rect
                    x="340"
                    y={ct.y}
                    width="585"
                    height="80"
                    rx="10"
                    fill={ct.win ? ct.c : '#ffffff'}
                    stroke={ct.c}
                    strokeWidth="2.5"
                    className={ct.win ? 'edu-pulse' : undefined}
                  />
                  <text x="358" y={ct.y + 29} fontSize="13" fontWeight="800" fill={ct.win ? '#ffffff' : ct.c}>
                    {ct.name}
                  </text>
                  <text x="358" y={ct.y + 55} fontSize="11" fontWeight="600" fill={ct.win ? '#ffffff' : '#334155'}>
                    {ct.math}
                  </text>
                  <rect x="745" y={ct.y + 22} width="164" height="36" rx="6" fill={ct.win ? '#0f172a' : ct.c} />
                  <text x="827" y={ct.y + 45} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                    {ct.dist}
                  </text>
                </g>
              ))}

              {/* Bottom Comparison Bar for Display 55" */}
              <rect x="35" y="314" width="890" height="38" rx="8" fill="#389e0d" />
              <text x="480" y="338" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#ffffff">
                Pembanding Sehat: Display 55&quot; Hawkeye [0,250 ; 0,032 ; 0,000] → d1 = 0,152 (Terdekat ke Normal) | d2 = 0,446 | d3 = 1,160
              </text>
            </g>
          )}

          {/* TAHAP 7: PEMETAAN 225 UNIT & EARLY WARNING */}
          {sceneIdx === 6 && (
            <g className="edu-anim">
              <rect x="35" y="16" width="890" height="38" rx="8" fill="#0f172a" />
              <text x="480" y="40" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
                Hasil Akhir Pengelompokan 225 Unit Inventaris Bidang Teknologi Informasi dan Komunikasi Polda Daerah Istimewa Yogyakarta
              </text>

              {[
                {
                  x: 35,
                  title: 'Kelompok 1 · Normal',
                  cnt: '220 Unit (97,78%)',
                  d1: 'Frekuensi servis rendah (0-1 kali)',
                  d2: 'Biaya wajar & tata kelola sehat',
                  c: '#389e0d',
                },
                {
                  x: 335,
                  title: 'Kelompok 2 · Waspada',
                  cnt: '2 Unit (0,89%)',
                  d1: '1. Radio Portabel APX1000i (68,2%)',
                  d2: '2. Duplexer Pemisah Sinyal (160,6%)',
                  c: '#d48806',
                },
                {
                  x: 635,
                  title: 'Kelompok 3 · Anomali',
                  cnt: '3 Unit (1,33%)',
                  d1: '1. Perekam NVR (180,5%) · 2. CCTV PTZ (307%)',
                  d2: '3. Access Switch Outdoor (764,1% Nilai Buku)',
                  c: '#cf1322',
                },
              ].map((card, i) => (
                <g key={i}>
                  <rect x={card.x} y="68" width="290" height="162" rx="12" fill={card.c} />
                  <text x={card.x + 18} y="98" fontSize="15" fontWeight="800" fill="#ffffff">
                    {card.title}
                  </text>
                  <text x={card.x + 18} y="136" fontSize="25" fontWeight="800" fill="#ffffff">
                    {card.cnt}
                  </text>
                  <line x1={card.x + 18} y1="152" x2={card.x + 272} y2="152" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={card.x + 18} y="178" fontSize="12" fontWeight="700" fill="#ffffff">
                    {card.d1}
                  </text>
                  <text x={card.x + 18} y="202" fontSize="12" fontWeight="700" fill="#ffffff">
                    {card.d2}
                  </text>
                </g>
              ))}

              {/* Early Warning Action Flow */}
              <rect x="35" y="246" width="890" height="106" rx="10" fill="#ffffff" stroke="#cf1322" strokeWidth="2.5" />
              <rect x="35" y="246" width="890" height="32" rx="8" fill="#cf1322" />
              <text x="53" y="267" fontSize="12.5" fontWeight="800" fill="#ffffff">
                Tindak Lanjut Otomatis: Sistem Peringatan Dini (Early Warning) &amp; Audit Investigasi
              </text>
              <text x="53" y="302" fontSize="12.5" fontWeight="700" fill="#0f172a">
                • 5 Unit Berisiko (3 Anomali Merah + 2 Waspada Kuning) otomatis dikirim ke Lonceng Notifikasi Pengawas Internal &amp; Kepala Bidang.
              </text>
              <text x="53" y="330" fontSize="12.5" fontWeight="700" fill="#334155">
                • Auditor memeriksa fisik barang, kewajaran nota suku cadang, Surat Perintah Kerja (SPK) vendor, atau kelayakan penghapusan aset.
              </text>
            </g>
          )}

          {/* TAHAP 8: VALIDASI SILANG PYTHON vs IBM SPSS */}
          {sceneIdx === 7 && (
            <g className="edu-anim">
              <rect x="35" y="24" width="390" height="216" rx="12" fill="#0f766e" />
              <text x="230" y="60" textAnchor="middle" fontSize="16" fontWeight="800" fill="#ffffff">
                Mesin Python Sistem Web
              </text>
              <text x="230" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
                (Pustaka Scikit-Learn Terintegrasi Langsung)
              </text>
              <rect x="58" y="102" width="344" height="118" rx="8" fill="#0f172a" />
              <text x="230" y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
                Normal: 6.413 | Waspada: 2.221 | Anomali: 1.366
              </text>
              <text x="230" y="160" textAnchor="middle" fontSize="13" fontWeight="700" fill="#4ade80">
                Rata-rata Jarak Euclidean: 0,1694033
              </text>
              <text x="230" y="190" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">
                Total Sampel Uji: 10.000 / 10.000
              </text>

              {/* 100% Badge */}
              <circle cx="480" cy="132" r="42" fill="#0f172a" className="edu-pulse" />
              <text x="480" y="128" textAnchor="middle" fontSize="19" fontWeight="800" fill="#4ade80">
                100%
              </text>
              <text x="480" y="148" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                IDENTIK
              </text>

              <rect x="535" y="24" width="390" height="216" rx="12" fill="#1d4ed8" />
              <text x="730" y="60" textAnchor="middle" fontSize="16" fontWeight="800" fill="#ffffff">
                IBM SPSS Statistics
              </text>
              <text x="730" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
                (Perangkat Lunak Statistik Rujukan Ilmiah)
              </text>
              <rect x="558" y="102" width="344" height="118" rx="8" fill="#0f172a" />
              <text x="730" y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
                Normal: 6.413 | Waspada: 2.221 | Anomali: 1.366
              </text>
              <text x="730" y="160" textAnchor="middle" fontSize="13" fontWeight="700" fill="#38bdf8">
                Rata-rata Jarak Euclidean: 0,1694034
              </text>
              <text x="730" y="190" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">
                Uji ANOVA: Sig. 0,000 (Sangat Nyata)
              </text>

              <rect x="35" y="258" width="890" height="92" rx="10" fill="#0f172a" />
              <text x="480" y="292" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#4ade80">
                Tabulasi Silang (Crosstabs): 10.000 dari 10.000 Data Cocok Sempurna (0 Penyimpangan Klasifikasi)
              </text>
              <text x="480" y="322" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#ffffff">
                Membuktikan perhitungan matematis sistem web akurat 100% dan dapat dipertanggungjawabkan untuk pengawasan aset negara.
              </text>
            </g>
          )}
        </svg>

        {/* Full Subtitle / Narration Transcript Box */}
        <div
          style={{
            padding: '13px 18px',
            background: '#ffffff',
            borderTop: '2px solid #cbd5e1',
            fontSize: 13.5,
            color: '#0f172a',
            lineHeight: 1.65,
          }}
        >
          <Tag color="#0f766e" style={{ fontWeight: 700, marginRight: 8, border: 'none' }}>
            Teks Narasi Lengkap
          </Tag>
          <span>{scene.narration}</span>
        </div>

        {/* Plain-Language Glossary Bar (100% Solid Color Cards) */}
        <div
          style={{
            padding: '14px 18px',
            background: '#ffffff',
            borderTop: '2px solid #cbd5e1',
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
            <BookOutlined style={{ marginRight: 6, color: '#0f766e' }} />
            PENJELASAN ISTILAH &amp; SINGKATAN PADA TAHAP INI:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
            {scene.glossary.map((g, idx) => (
              <div
                key={idx}
                style={{
                  background: g.color,
                  borderRadius: 8,
                  padding: '11px 15px',
                  color: '#ffffff',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 13, color: '#ffffff', marginBottom: 4 }}>{g.term}</div>
                <div style={{ fontSize: 12, color: '#ffffff', lineHeight: 1.5, fontWeight: 500 }}>{g.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls & 8-Stage Chapter Selector */}
      <div
        style={{
          marginTop: 14,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Space wrap>
          <Button icon={<StepBackwardOutlined />} disabled={sceneIdx === 0} onClick={() => goToScene(sceneIdx - 1)}>
            Sebelumnya
          </Button>
          <Button
            type="primary"
            icon={playing ? <PauseOutlined /> : <CaretRightOutlined />}
            onClick={handleTogglePlay}
            style={{ background: '#0f766e', borderColor: '#0f766e', fontWeight: 700 }}
          >
            {playing ? 'Jeda Narasi' : sceneIdx === SCENES.length - 1 ? 'Putar Ulang' : 'Putar Edukasi'}
          </Button>
          <Button
            icon={<StepForwardOutlined />}
            disabled={sceneIdx === SCENES.length - 1}
            onClick={() => goToScene(sceneIdx + 1)}
          >
            Berikutnya
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              setSceneIdx(0);
              setPlaying(true);
            }}
          >
            Mulai Dari Tahap 1
          </Button>
        </Space>

        <Space wrap size={6}>
          {SCENES.map((s, idx) => (
            <Tooltip key={s.id} title={s.badge}>
              <Button
                size="small"
                type={idx === sceneIdx ? 'primary' : 'default'}
                style={
                  idx === sceneIdx
                    ? { background: '#0f172a', borderColor: '#0f172a', fontWeight: 700 }
                    : { fontWeight: 600 }
                }
                onClick={() => goToScene(idx)}
              >
                {idx + 1}
              </Button>
            </Tooltip>
          ))}
        </Space>
      </div>
      <Progress
        percent={Math.round(((sceneIdx + 1) / SCENES.length) * 100)}
        showInfo={false}
        strokeColor="#0f766e"
        size="small"
        style={{ marginTop: 8 }}
      />
          </div>
        </div>
      </div>
    </Card>
  );
}
