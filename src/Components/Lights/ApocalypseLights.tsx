function ApocalypseLights() {
  return (
    <>
      <color attach="background" args={["#191a19"]} />
      <fogExp2 attach="fog" args={["#2b241e", 0.0042]} />

      <ambientLight intensity={0.5} color="#91a0a7" />
      <hemisphereLight args={["#69747c", "#2b231c", 0.7]} />

      <directionalLight
        castShadow
        position={[-140, 90, -120]}
        intensity={2.3}
        color="#ff9857"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
        shadow-camera-near={1}
        shadow-camera-far={500}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[120, 60, 120]} intensity={0.4} color="#54718c" />
    </>
  );
}

export default ApocalypseLights;
