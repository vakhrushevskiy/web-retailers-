import { useState } from "react";

import Button from "../../components/Button/Button.jsx";

import "./styles.css";

const emptyFilters = { name: "", code: "", type: "", status: "" };

const RetailerFilters = ({ onApply, types, statuses }) => {
  const [draft, setDraft] = useState(emptyFilters);
  const setField = (field) => (e) => setDraft((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="table-filters">
      <div className="table-inputs">
        <input aria-label="Название" placeholder="Название" value={draft.name} onChange={setField("name")} />
        <input aria-label="Код" placeholder="Код" value={draft.code} onChange={setField("code")} />
        <select aria-label="Тип" value={draft.type} onChange={setField("type")}>
          <option value="">Все типы</option>
          {types.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select aria-label="Статус" value={draft.status} onChange={setField("status")}>
          <option value="">Все статусы</option>
          {statuses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-buttons">
        <Button type="secondary" onClick={() => onApply(draft)}>
          Применить
        </Button>
        <Button
          type="secondary"
          onClick={() => {
            setDraft(emptyFilters);
            onApply(emptyFilters);
          }}
        >
          Сбросить
        </Button>
      </div>
    </div>
  );
};

export default RetailerFilters;
