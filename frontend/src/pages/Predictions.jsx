import ModelReport from "../components/ModelReport.jsx";
import PredictionForm from "../components/PredictionForm.jsx";
import Simulator from "../components/Simulator.jsx";

export default function Predictions() {
  return (
    <>
      <h1>Predict demand</h1>
      <PredictionForm />
      <Simulator />
      <ModelReport />
    </>
  );
}
