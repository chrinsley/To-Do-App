import axiosInstance from "../axios/axios";

export async function getTodos() {
  const response = await axiosInstance.get("/api/todos/");
  const data = response.data;

  if (Array.isArray(data)) return data;

  if (data && Array.isArray(data.results)) {
    return data.results;
  }

  throw new Error("The API response did not contain a todo list.");
}

export async function createTodo(title) {
  const response = await axiosInstance.post("/api/todos/", {
    title,
    completed: false,
  });
  return response.data;
}

export async function updateTodo(id, data) {
  const response = await axiosInstance.patch(`/api/todos/${id}/`, data);
  return response.data;
}

export async function deleteTodo(id) {
  await axiosInstance.delete(`/api/todos/${id}/`);
  return null;
}
