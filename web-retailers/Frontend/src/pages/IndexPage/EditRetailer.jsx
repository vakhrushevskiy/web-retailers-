import { useState } from "react";

import Button from "../../components/Button/Button.jsx";
import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import RetailerForm from "../../components/RetailerForm/RetailerForm.jsx";
import { checkCycle, deleteRetailer, updateRetailer, validateRetailerData } from "../../utils/api/retailers.js";

import "./styles.css";

const EditRetailer = ({ record, onUpdate, types, statuses, retailers }) => {
  const [draft, setDraft] = useState(record);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    const validation = validateRetailerData(draft);
    setErrors(validation);
    setSaveError("");

    if (Object.keys(validation).length) {
      return;
    }

    try {
      await updateRetailer(record.id, draft);
      setResult(null);
      await onUpdate();
    } catch (e) {
      setSaveError(e.message);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Удалить «${record.name}»?`)) {
      return;
    }

    try {
      await deleteRetailer(record.id);
      await onUpdate();
    } catch (e) {
      setSaveError(e.message);
    }
  };

  const check = async () => {
    setBusy(true);
    setResult(null);
    setSaveError("");

    try {
      setResult(await checkCycle(record.id));
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const describe = (id) => retailers.find((r) => r.id === id)?.name ?? `ID ${id}`;
  const chain = (ids) => ids.map((id) => `${describe(id)} [${id}]`).join(" → ");

  return (
    <EditPanel title="Редактирование ритейлера" error={saveError} onSave={save} onDelete={remove}>
      <RetailerForm
        record={draft}
        errors={errors}
        onChange={change}
        types={types}
        statuses={statuses}
        retailers={retailers}
      />
      <div className="cycle-panel">
        <Button type="primary" disabled={busy} onClick={check}>
          {busy ? "Проверяем…" : "Проверить иерархию"}
        </Button>
        <p className="hint">Проверяются сохранённые в базе связи.</p>
        {result && (
          <div className={`cycle-result ${result.status === "ok" ? "cycle-ok" : "cycle-error"}`} role="status">
            <strong>{result.message}</strong>
            <p>Путь: {chain(result.path) || "—"}</p>
            {result.has_cycle && <p>Участники цикла: {chain(result.cycle_nodes)}</p>}
          </div>
        )}
      </div>
    </EditPanel>
  );
};

export default EditRetailer;
