"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  CreateTaskInput,
  GuestUser,
  MoveTaskInput,
  Task,
  UpdateTaskInput
} from "@nexa/contracts";
import { api, ApiError } from "@/lib/api";

const tokenKey = "nexa-guest-token";
const userKey = "nexa-guest-user";

export type ServerStatus = "checking" | "slow" | "ready" | "error";

export function useTaskWorkspace() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<GuestUser | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessionReady, setSessionReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus>("checking");

  const wakeServer = useCallback(async () => {
    setServerStatus("checking");
    setError(null);
    const slowTimer = window.setTimeout(() => {
      setServerStatus((current) => (current === "checking" ? "slow" : current));
    }, 5000);
    try {
      await api.health();
      setServerStatus("ready");
      return true;
    } catch {
      setServerStatus("error");
      return false;
    } finally {
      window.clearTimeout(slowTimer);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setToken(null);
    setUser(null);
    setTasks([]);
  }, []);

  const loadTasks = useCallback(
    async (sessionToken: string) => {
      try {
        setLoading(true);
        const data = await api.getTasks(sessionToken);
        setTasks(data);
        setError(null);
      } catch (requestError) {
        if (requestError instanceof ApiError && requestError.status === 401) clearSession();
        setError(requestError instanceof Error ? requestError.message : "Unable to load tasks");
      } finally {
        setLoading(false);
      }
    },
    [clearSession]
  );

  useEffect(() => {
    void wakeServer();
    const storedToken = localStorage.getItem(tokenKey);
    const storedUser = localStorage.getItem(userKey);
    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as GuestUser;
        setToken(storedToken);
        setUser(parsedUser);
        void loadTasks(storedToken);
      } catch {
        clearSession();
      }
    }
    setSessionReady(true);
  }, [clearSession, loadTasks, wakeServer]);

  const login = async () => {
    try {
      setLoading(true);
      setError(null);
      const session = await api.guestLogin();
      localStorage.setItem(tokenKey, session.accessToken);
      localStorage.setItem(userKey, JSON.stringify(session.user));
      setToken(session.accessToken);
      setUser(session.user);
      await loadTasks(session.accessToken);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Guest login failed");
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (input: CreateTaskInput) => {
    if (!token) return;
    const created = await api.createTask(token, input);
    setTasks((current) => [...current, created]);
    return created;
  };

  const updateTask = async (id: string, input: UpdateTaskInput) => {
    if (!token) return;
    const previous = tasks;
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...input } : task))
    );
    try {
      const updated = await api.updateTask(token, id, input);
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
      return updated;
    } catch (requestError) {
      setTasks(previous);
      throw requestError;
    }
  };

  const moveTask = async (id: string, input: MoveTaskInput) => {
    if (!token) return;
    const previous = tasks;
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...input } : task))
    );
    try {
      const updated = await api.moveTask(token, id, input);
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
      return updated;
    } catch (requestError) {
      setTasks(previous);
      throw requestError;
    }
  };

  const deleteTask = async (id: string) => {
    if (!token) return;
    const previous = tasks;
    setTasks((current) => current.filter((task) => task.id !== id));
    try {
      await api.deleteTask(token, id);
    } catch (requestError) {
      setTasks(previous);
      throw requestError;
    }
  };

  return {
    token,
    user,
    tasks,
    loading,
    error,
    serverStatus,
    sessionReady,
    wakeServer,
    login,
    logout: clearSession,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    reload: () => token && loadTasks(token)
  };
}
