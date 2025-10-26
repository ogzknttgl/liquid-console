import React, { useMemo, useState } from "react";
import "./index.css";
import {
  ConfigProvider,
  theme,
  Input,
  Menu,
  Form,
  Select,
  DatePicker,
  Button,
  Table,
  List,
  Tag,
  Space,
  Segmented,
  Empty,
} from "antd";
import type { MenuProps, TableProps } from "antd";

const { RangePicker } = DatePicker;

/* ---------- Sol panel menüsü (mock) ---------- */
const kaynakMenu: MenuProps["items"] = [
  {
    key: "db",
    label: "Veritabanları",
    children: [
      { key: "db.users", label: "users" },
      { key: "db.orders", label: "orders" },
      { key: "db.payments", label: "payments" },
    ],
  },
  {
    key: "logs",
    label: "Log Kaynakları",
    children: [
      { key: "logs.app", label: "app-logs" },
      { key: "logs.auth", label: "auth-logs" },
      { key: "logs.audit", label: "audit-logs" },
    ],
  },
  {
    key: "streams",
    label: "Streamler",
    children: [
      { key: "streams.kafka", label: "kafka-events" },
      { key: "streams.redis", label: "redis-queue" },
    ],
  },
];

/* ---------- Tablo verisi (mock) ---------- */
type Row = { id: number; user: string; action: string; status: "OK" | "WARN" | "ERR"; ts: string };
const ALL_ROWS: Row[] = new Array(24).fill(0).map((_, i) => ({
  id: 1000 + i,
  user: ["alice", "bob", "carol", "dan"][i % 4],
  action: ["LOGIN", "QUERY", "INSERT", "DELETE", "EXPORT", "UPDATE"][i % 6],
  status: (["OK", "WARN", "ERR", "OK", "OK", "WARN"][i % 6] as Row["status"]),
  ts: `2025-10-${(i % 9) + 21} 13:${(10 + i) % 60}`.padEnd(19, "0"),
}));

const columns: TableProps<Row>["columns"] = [
  { title: "ID", dataIndex: "id", width: 90 },
  { title: "Kullanıcı", dataIndex: "user", width: 120 },
  { title: "Aksiyon", dataIndex: "action", width: 130 },
  {
    title: "Durum",
    dataIndex: "status",
    width: 110,
    render: (s: Row["status"]) => (
      <Tag color={s === "OK" ? "green" : s === "WARN" ? "gold" : "red"}>{s}</Tag>
    ),
  },
  { title: "Zaman", dataIndex: "ts" },
];

/* ---------- Sağ panel (mock) ---------- */
const olaylar = new Array(14).fill(0).map((_, i) => ({
  title: ["Job tamamlandı", "ETL uyarısı", "Hata yakalandı", "Bağlantı kuruldu"][i % 4],
  desc: ["nightly-export", "etl: missing fields", "500 at /api/export", "kafka connected"][i % 4],
  time: `13:${(10 + i) % 60}`.padEnd(5, "0"),
}));

/* Basit mock “sorgu çalıştırma”: seçilen kaynağa göre filtrele */
function runMockQuery(source?: string, q?: string): Row[] {
  let data = ALL_ROWS;
  if (source?.includes("users")) data = data.filter((r) => ["LOGIN", "UPDATE"].includes(r.action));
  if (source?.includes("orders"))
    data = data.filter((r) => ["INSERT", "DELETE", "EXPORT"].includes(r.action));
  if (source?.includes("app")) data = data.filter((r) => r.status !== "OK");
  if (q && q.toLowerCase().includes("error")) data = data.filter((r) => r.status !== "OK");
  return data.slice(0, 18);
}

type Mode = "Sorgu" | "Sonuç";

/* ---------- Uygulama ---------- */
const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>("Sorgu");
  const [form] = Form.useForm();
  const [results, setResults] = useState<Row[] | null>(null);

  const hasResults = !!(results && results.length);

  const currentSummary = useMemo(() => {
    const src = form.getFieldValue("source") || "—";
    const qry = form.getFieldValue("q") || "—";
    return `Kaynak: ${src} · Sorgu: ${qry}`;
  }, [mode, results]);

  const handleRun = () => {
    const { source, q } = form.getFieldsValue();
    const data = runMockQuery(source, q);
    setResults(data);
    setMode("Sonuç");
  };

  const handleClear = () => {
    form.resetFields();
    setResults(null);
    setMode("Sorgu");
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#667085",
          colorText: "#23262a",
          colorTextSecondary: "#58606b",
          colorBgContainer: "transparent",
          colorBgElevated: "transparent",
          colorBorder: "rgba(40,44,52,.15)",
          borderRadius: 12,
          fontSize: 14,
        },
        components: {
          Table: {
            headerBg: "rgba(140,150,165,0.28)",
            headerColor: "#1e1f22",
            rowHoverBg: "rgba(140,150,165,0.18)",
          },
          Tag: { defaultBg: "rgba(140,150,165,0.24)", colorBorder: "transparent" },
        },
      }}
    >
      <div className="shell">
        <div className="canvas">
          {/* Sol Panel */}
          <div style={{ gridRow: "1 / 3" }}>
            <div className="glass panel">
              <h3>Kaynaklar</h3>
              <Input placeholder="Ara…" allowClear style={{ marginBottom: 10 }} />
              <div className="panel-body">
                <Menu mode="inline" items={kaynakMenu} />
              </div>
            </div>
          </div>
  
          {/* Üst Orta: Sorgu/Sonuç Segmented kontrol (pill cam) */}
          <div style={{ gridColumn: "2 / 3", justifySelf: "center", alignSelf: "start" }}>
            <div className="glass glass--pill">
              <Segmented<Mode>
                options={["Sorgu", "Sonuç"]}
                value={mode}
                onChange={(val) => setMode(val as Mode)}
              />
            </div>
          </div>
  
          {/* Orta Panel: Mod'a göre içerik */}
          <div style={{ gridColumn: "2 / 3", gridRow: "2 / 3" }}>
            <div className="glass panel" style={{ height: "100%" }}>
              {mode === "Sorgu" && (
                <>
                  <Form form={form} layout="inline" style={{ marginBottom: 12, gap: 8 }}>
                    <Form.Item name="source" label="Kaynak">
                      <Select
                        style={{ width: 180 }}
                        options={[
                          { value: "db.users", label: "users" },
                          { value: "db.orders", label: "orders" },
                          { value: "logs.app", label: "app-logs" },
                        ]}
                        placeholder="Seçiniz"
                        /* Popup’ı panel içinde render et → cam görünüm */
                        getPopupContainer={(node) => node?.parentElement as HTMLElement}
                      />
                    </Form.Item>
                    <Form.Item name="q" label="Sorgu">
                      <Input
                        placeholder="SELECT * FROM … / level:ERROR"
                        style={{ width: 260 }}
                      />
                    </Form.Item>
                    <Form.Item name="range" label="Tarih">
                      <RangePicker
                        /* Popup’ı panel içinde render et → cam görünüm */
                        getPopupContainer={(node) => node?.parentElement as HTMLElement}
                      />
                    </Form.Item>
                    <Form.Item>
                      <Space>
                        <Button type="primary" onClick={handleRun}>
                          Çalıştır
                        </Button>
                        <Button onClick={handleClear}>Temizle</Button>
                      </Space>
                    </Form.Item>
                  </Form>
  
                  <div className="panel-body" style={{ display: "grid", placeItems: "center" }}>
                    <Empty
                      description="Sonuçlar burada görünecek"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  </div>
                </>
              )}
  
              {mode === "Sonuç" && (
                <>
                  <div style={{ marginBottom: 8, fontSize: 12, opacity: 0.8 }}>
                    {currentSummary}
                  </div>
                  <div className="panel-body">
                    {hasResults ? (
                      <Table<Row>
                        className="glass-table"
                        size="small"
                        rowKey="id"
                        columns={columns}
                        dataSource={results!}
                        pagination={{ pageSize: 8 }}
                      />
                    ) : (
                      <div style={{ height: "100%", display: "grid", placeItems: "center" }}>
                        <Empty description="Henüz sonuç yok" />
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", marginTop: 8 }}>
                    <Button onClick={() => setMode("Sorgu")}>Geri dön</Button>
                  </div>
                </>
              )}
            </div>
          </div>
  
          {/* Sağ Panel */}
          <div style={{ gridRow: "1 / 3" }}>
            <div className="glass panel" style={{ height: "100%" }}>
              <h3>Olaylar</h3>
              <div className="panel-body">
                <List
                  itemLayout="horizontal"
                  dataSource={olaylar}
                  renderItem={(it) => (
                    <List.Item style={{ paddingLeft: 0, paddingRight: 0 }}>
                      <List.Item.Meta
                        title={<span style={{ fontWeight: 600 }}>{it.title}</span>}
                        description={<span style={{ color: "#6b7280" }}>{it.desc}</span>}
                      />
                      <Tag bordered={false} color="default">
                        {it.time}
                      </Tag>
                    </List.Item>
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );  
};

export default App;
