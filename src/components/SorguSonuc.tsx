import React from "react";
import LiquidGlass from "liquid-glass-react";
import { Typography } from "antd";

const { Title } = Typography;

const SorguSonuc: React.FC = () => {
  return (
    <>
      <LiquidGlass style={{ padding: "6px 20px", borderRadius: 12, marginBottom: 10 }}>
        <Title level={4} style={{ margin: 0, textAlign: "center", color: "#333" }}>
          Sorgu / Sonuç
        </Title>
      </LiquidGlass>

      <LiquidGlass style={{ flex: 1, width: "92%", borderRadius: 20, padding: 20 }} children={undefined}>
        {/* TODO: sorgu formu, tablo veya sonuç alanı */}
      </LiquidGlass>
    </>
  );
};

export default SorguSonuc;