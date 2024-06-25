import React, { useState, ChangeEvent } from "react";
import { useSelector } from "react-redux";
import InputField from "../Shared/InputField";
import { UserLogo } from "../../assets/svgs";
import { RootState } from "../../store/store";

const Demo: React.FC = () => {
  const demoData = useSelector((state: RootState) => state.demoReducer);

  const [dummyText, setDummyText] = useState<string>("");

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setDummyText(e.target.value);
  };

  return (
    <div
      style={{
        padding: "0 100px",
      }}
    >
      <h2>{demoData.name}</h2>
      <p>
        React.js, or simply React, is a popular JavaScript library for building
        user interfaces, particularly for single-page applications where user
        interactions are dynamic and frequent. It was developed and is
        maintained by Facebook and a community of individual developers and
        companies. React is known for its efficiency, flexibility, and
        declarative approach to building UI components.
      </p>

      <div>
        <InputField
          label="sample input"
          type="text"
          value={dummyText}
          onChange={handleInputChange}
          maxLength={40}
        />
      </div>

      <div style={{ display: "flex" }}>
        <div style={{ width: "100px" }} className="svg-hover-color-change">
          {UserLogo}
        </div>
        <div>
          <h3>{dummyText}</h3>
        </div>
      </div>
    </div>
  );
};

export default Demo;
