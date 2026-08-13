import cn from "classnames";
import "../styles/PasswordStrengthMeter.css"
const getStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
};

const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];

const PasswordStrengthMeter = ({ password }) => {
  const score = getStrength(password);
  const level = score === 0 ? 0 : score - 1;

  return (
    <div className="password-strength-wrapper">
      <div className="password-strength-bars">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className={cn("password-strength-bar", {
              "password-strength-bar-active": index < score,
              [`password-strength-bar-level-${level}`]: index < score,
            })}
          />
        ))}
      </div>
      {password && <span className="password-strength-label">{labels[level]}</span>}
    </div>
  );
};

export default PasswordStrengthMeter;
