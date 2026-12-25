import Model3D from "../../Components/Model3D/Model3D";
import { buildings } from "./layout";

function CityBuildings() {
  return (
    <group name="city-buildings">
      {buildings.map((building, index) => (
        <Model3D key={`building-${index}`} {...building} />
      ))}
    </group>
  );
}

export default CityBuildings;
