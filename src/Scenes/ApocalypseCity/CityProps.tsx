import { models } from "../../assets/models";
import Model3D from "../../Components/Model3D/Model3D";
import { fires, props, scatteredDebris } from "./layout";

function CityProps() {
  return (
    <group name="city-props">
      {props.map((item, index) => (
        <Model3D key={`prop-${index}`} {...item} />
      ))}

      {scatteredDebris.map((item, index) => (
        <Model3D key={`debris-${index}`} {...item} />
      ))}

      {fires.map((fire, index) => (
        <group key={`fire-${index}`} position={fire.position}>
          <Model3D src={fire.src} position={[0, 0, 0]} rotation={fire.rotation} />
          <Model3D src={models.Survival.fire} position={[0, 0.4, 0]} scale={1.5} />
          <pointLight
            position={[0, 2.4, 0]}
            color="#ff6a22"
            intensity={26}
            distance={30}
            decay={2}
          />
        </group>
      ))}
    </group>
  );
}

export default CityProps;
