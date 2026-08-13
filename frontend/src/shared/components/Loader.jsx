import { FaSpinner } from "react-icons/fa";
import "./Loader.css"
const Loader = ({ fullScreen = true }) => {
  return (
    <div className={classNamesWrapper(fullScreen)}>
      <FaSpinner className="loader-spin-icon" />
    </div>
  );
};

const classNamesWrapper = (fullScreen) => {
  return fullScreen ? "loader-fullscreen" : "loader-inline";
};

export default Loader;
