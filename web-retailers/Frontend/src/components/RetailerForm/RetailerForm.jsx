import { useId } from "react";

import Label from "../Label/Label.jsx";

import "./styles.css";

const RetailerForm = ({ record, errors = {}, onChange, types, statuses, retailers }) => {
  const formId = useId();
  const fields = [
    { key: "name", label: "Название", type: "text" },
    { key: "code", label: "Код", type: "text" },
    { key: "parent_id", label: "Родительский ритейлер", options: retailers, empty: "Нет родителя" },
    { key: "type_id", label: "Тип", options: types, empty: "Не выбрано" },
    { key: "status_id", label: "Статус", options: statuses, empty: "Не выбрано" },
    { key: "priority", label: "Приоритет (1–10)", type: "number" },
  ];

  return (
    <div className="retailer-form-container">
      {fields.map(({ key, label, options, empty, type }) => (
        <div className="retailer-field" key={key}>
          <Label htmlFor={`${formId}-${key}`} text={label} errorText={errors[key]?.join(" ")} />
          {options ? (
            <select id={`${formId}-${key}`} value={record[key] ?? ""} onChange={(e) => onChange(key, e.target.value)}>
              <option value="">{empty}</option>
              {options.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.code ? ` (${item.code})` : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`${formId}-${key}`}
              type={type}
              value={record[key] ?? ""}
              onChange={(e) => onChange(key, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default RetailerForm;
