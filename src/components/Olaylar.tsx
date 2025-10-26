import React from "react";
import LiquidGlass from "liquid-glass-react";
import { Typography } from "antd";

const { Title } = Typography;

const Olaylar: React.FC = () => {
  return (
    <LiquidGlass
      style={{
        height: "100%",
        borderRadius: 20,
        padding: 16,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Title level={4} style={{ marginTop: 0, color: "#333" }}>Olaylar</Title>
      {/* TODO: olay akışı / log listesi */}
    </LiquidGlass>
  );
};

export default Olaylar;