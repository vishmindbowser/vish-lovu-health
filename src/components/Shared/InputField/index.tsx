import React, { ChangeEvent } from "react";

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  type: string;
  maxLength?: number;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  type,
  maxLength,
}) => {
  return (
    <div>
      <div style={{ fontSize: "14px", marginBottom: "10px" }}>{label}</div>
      <div>
        <input
          data-testid="input-field"
          type={type}
          value={value}
          onChange={onChange}
          style={{
            width: "300px",
            lineHeight: "40px",
            fontSize: "16px",
            padding: "0 10px",
            outline: "none",
          }}
          maxLength={maxLength}
        />
      </div>
    </div>
  );
};

export default InputField;
