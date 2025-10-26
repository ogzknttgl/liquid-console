import React from "react";
import LiquidGlass from "liquid-glass-react";
import { Typography } from "antd";

const { Title } = Typography;

const Kaynaklar: React.FC = () => {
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
      <Title level={4} style={{ marginTop: 0, color: "#333" }}>Kaynaklar</Title>
      {/* TODO: kaynak listesi (Tree, Menu vs.) */}
    </LiquidGlass>
  );
};

export default Kaynaklar;