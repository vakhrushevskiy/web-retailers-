import { apiAddress, getToken } from "./api.js";

const dictionaryApi = (table) => {
  const route = `${apiAddress}/${table}`;

  const send = async (url, method = "GET", body) => {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
      body: body && JSON.stringify(body),
    });

    if (!res.ok) {
      throw new Error((await res.json()).message);
    }

    return res;
  };

  return {
    list: async () => (await send(`${route}?order=name`)).json(),
    add: (record) => send(route, "POST", record),
    update: (id, changes) => send(`${route}?id=eq.${id}`, "PATCH", changes),
    remove: (id) => send(`${route}?id=eq.${id}`, "DELETE"),
  };
};

export const typesApi = dictionaryApi("retailer_types");
export const statusesApi = dictionaryApi("retailer_statuses");
export const dictionaries = [
  { key: "retailer_types", title: "Типы ритейлеров", api: typesApi },
  { key: "retailer_statuses", title: "Статусы ритейлеров", api: statusesApi },
];
