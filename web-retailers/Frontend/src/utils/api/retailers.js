import { apiAddress, getToken } from "./api.js";

const route = apiAddress + "/retailers";
const fields = "id,name,code,parent_id,type_id,status_id,priority";

const send = async (url, method = "GET", body, headers = {}) => {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Ошибка HTTP ${res.status}`);
  }

  return res;
};

export const getRetailers = async ({
  page = 1,
  amount = 10,
  sort = { field: "id", direction: "asc" },
  filters = {},
} = {}) => {
  const params = new URLSearchParams({
    select: fields,
    order: `${sort.field}.${sort.direction}${sort.field === "id" ? "" : ",id.asc"}`,
    limit: amount,
    offset: (page - 1) * amount,
  });

  if (filters.name) {
    params.set("name", `ilike.*${filters.name}*`);
  }

  if (filters.code) {
    params.set("code", `ilike.*${filters.code}*`);
  }

  if (filters.type) {
    params.set("type_id", `eq.${filters.type}`);
  }

  if (filters.status) {
    params.set("status_id", `eq.${filters.status}`);
  }

  const res = await send(`${route}?${params}`, "GET", undefined, { Prefer: "count=exact" });
  const items = await res.json();
  const total = Number(res.headers.get("Content-Range")?.split("/")[1] ?? items.length);
  return { items, total };
};

export const getRetailerOptions = async () => (await send(`${route}?select=id,name,code&order=name.asc`)).json();

const payload = ({ name, code, parent_id, type_id, status_id, priority }) => ({
  name: name.trim(),
  code: code.trim(),
  parent_id: parent_id === "" || parent_id == null ? null : Number(parent_id),
  type_id: Number(type_id),
  status_id: Number(status_id),
  priority: Number(priority),
});

export const addRetailer = (record) => send(route, "POST", payload(record));
export const updateRetailer = (id, record) => send(`${route}?id=eq.${id}`, "PATCH", payload(record));
export const deleteRetailer = (id) => send(`${route}?id=eq.${id}`, "DELETE");
export const checkCycle = async (id) =>
  (await send(`${apiAddress}/rpc/check_cycle`, "POST", { p_retailer_id: id })).json();

export const validateRetailerData = (record) => {
  const errors = {};
  const name = (record.name ?? "").trim();
  const code = (record.code ?? "").trim();

  if (!name || name.length > 100) {
    errors.name = ["Введите название длиной от 1 до 100 символов"];
  }

  if (!code || code.length > 20) {
    errors.code = ["Введите код длиной от 1 до 20 символов"];
  }

  if (!record.type_id) {
    errors.type_id = ["Выберите тип"];
  }

  if (!record.status_id) {
    errors.status_id = ["Выберите статус"];
  }

  if (record.priority == null || record.priority === "" || !Number.isInteger(Number(record.priority))) {
    errors.priority = ["Введите целое число"];
  }

  return errors;
};
