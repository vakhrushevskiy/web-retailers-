import "../../components/EditPanel/styles.css";
import "../../components/SelectTable/styles.css";
import "./styles.css";

import { useCallback, useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import RetailerForm from "../../components/RetailerForm/RetailerForm.jsx";
import { statusesApi, typesApi } from "../../utils/api/dictionaries.js";
import { addRetailer, getRetailerOptions, getRetailers, validateRetailerData } from "../../utils/api/retailers.js";
import EditRetailer from "./EditRetailer.jsx";
import RetailerFilters from "./RetailerFilters.jsx";

const pageSizes = [10, 20, 50];

const columns = [
  { key: "id", title: "ID" },
  { key: "name", title: "Название" },
  { key: "code", title: "Код" },
  { key: "parent_id", title: "Родитель" },
  { key: "type_id", title: "Тип" },
  { key: "status_id", title: "Статус" },
  { key: "priority", title: "Приоритет" },
];

const IndexPage = () => {
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState(pageSizes[0]);
  const [sort, setSort] = useState({ field: "id", direction: "asc" });
  const [filters, setFilters] = useState({});
  const [retailerList, setRetailerList] = useState({ items: [], total: 0 });
  const [currentRetailerId, setCurrentRetailerId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newRetailer, setNewRetailer] = useState({});
  const [addErrors, setAddErrors] = useState({});
  const [addError, setAddError] = useState("");
  const [listError, setListError] = useState("");
  const [references, setReferences] = useState({ types: [], statuses: [], retailers: [] });
  const [revision, setRevision] = useState(0);
  const current = retailerList.items.find((item) => item.id === currentRetailerId);
  const lookup = (items, id) => items.find((item) => item.id === id)?.name ?? (id == null ? "—" : String(id));

  const openAddDialog = () => {
    setNewRetailer({ priority: 1 });
    setAddErrors({});
    setAddError("");
    setIsAddOpen(true);
  };

  const closeAddDialog = () => setIsAddOpen(false);

  const changeNewRetailer = (key, value) => {
    setNewRetailer((prev) => ({ ...prev, [key]: value }));
  };

  const saveNewRetailer = () => {
    const validation = validateRetailerData(newRetailer);

    if (Object.keys(validation).length) {
      setAddErrors(validation);
      return;
    }

    setAddErrors({});
    setAddError("");
    addRetailer(newRetailer)
      .then(() => {
        closeAddDialog();
        updateRetailerList();
      })
      .catch((e) => setAddError(e.message));
  };

  const updateRetailerList = useCallback(async () => {
    try {
      const [data, types, statuses, retailers] = await Promise.all([
        getRetailers({ page, amount, sort, filters }),
        typesApi.list(),
        statusesApi.list(),
        getRetailerOptions(),
      ]);
      setRetailerList(data);
      setReferences({ types, statuses, retailers });
      setListError("");
      setCurrentRetailerId((prev) =>
        data.items.some((item) => item.id === prev) ? prev : (data.items[0]?.id ?? null),
      );
      setRevision((prev) => prev + 1);

      if (!data.items.length && page > 1) {
        setPage(page - 1);
      }
    } catch (e) {
      setListError(e.message);
    }
  }, [page, amount, sort, filters]);

  useEffect(() => {
    void updateRetailerList();
  }, [updateRetailerList]);

  const pages = Math.max(1, Math.ceil(retailerList.total / amount));
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  const toggleSort = (field) => {
    setSort((prev) => ({ field, direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc" }));
    setPage(1);
  };

  return (
    <>
      <PageLayout title="Управление ритейлерами">
        <div className="main-table">
          <Card>
            <div className="table-title">
              <h3>Реестр ритейлеров</h3>
              <Button type="secondary" onClick={openAddDialog}>
                + Добавить
              </Button>
            </div>
            <RetailerFilters
              types={references.types}
              statuses={references.statuses}
              onApply={(newFilters) => {
                setFilters(newFilters);
                setPage(1);
              }}
            />
            {listError && <p className="save-error">{listError}</p>}
            <table className="item-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="sortable" onClick={() => toggleSort(col.key)}>
                      {col.title} {sort.field === col.key && (sort.direction === "asc" ? "↑" : "↓")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {retailerList.items.map((st) => (
                  <tr
                    key={st.id}
                    onClick={() => setCurrentRetailerId(st.id)}
                    className={st.id === currentRetailerId ? "selected" : ""}
                  >
                    <td>{st.id}</td>
                    <td>{st.name}</td>
                    <td>{st.code}</td>
                    <td>{lookup(references.retailers, st.parent_id)}</td>
                    <td>{lookup(references.types, st.type_id)}</td>
                    <td>{lookup(references.statuses, st.status_id)}</td>
                    <td>{st.priority}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-footer">
              <select
                value={amount}
                onChange={(e) => {
                  setAmount(Number(e.target.value));
                  setPage(1);
                }}
              >
                {pageSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <Button type="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ‹
              </Button>
              {pageNumbers.map((n) => (
                <Button key={n} type={n === page ? "primary" : "secondary"} onClick={() => setPage(n)}>
                  {n}
                </Button>
              ))}
              <Button type="secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>
                ›
              </Button>
            </div>
          </Card>
        </div>
        <div className="edit-section">
          {current && (
            <EditRetailer
              key={`${current.id}-${revision}`}
              record={current}
              onUpdate={updateRetailerList}
              {...references}
            />
          )}
        </div>
      </PageLayout>
      {isAddOpen && (
        <Modal title="Новый ритейлер" onClose={closeAddDialog}>
          <RetailerForm record={newRetailer} errors={addErrors} onChange={changeNewRetailer} {...references} />
          {addError && <p className="save-error">{addError}</p>}
          <div className="edit-buttons-section">
            <Button type="secondary" onClick={closeAddDialog}>
              Отмена
            </Button>
            <Button type="success" onClick={saveNewRetailer}>
              Сохранить
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default IndexPage;
