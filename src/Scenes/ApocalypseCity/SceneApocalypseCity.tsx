import ApocalypseLights from "../../Components/Lights/ApocalypseLights";
import CityBuildings from "./CityBuildings";
import CityGround from "./CityGround";
import CityProps from "./CityProps";

function SceneApocalypseCity() {
  return (
    <>
      <ApocalypseLights />
      <CityGround />
      <CityBuildings />
      <CityProps />
    </>
  );
}

export default SceneApocalypseCity;
