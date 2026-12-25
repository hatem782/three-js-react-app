import Model3D from "../../Components/Model3D/Model3D";
import { groundTiles } from "./layout";

function CityGround() {
  return (
    <group name="city-ground">
      {groundTiles.map((tile, index) => (
        <Model3D key={`ground-${index}`} {...tile} />
      ))}
    </group>
  );
}

export default CityGround;
