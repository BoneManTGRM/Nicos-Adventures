import {useEffect, useState} from "react";
import {useAppStore} from "../app/AppStoreContext";
import {dayNumber, putCheck, type MissionKey, type Practice} from "./dailyMissions";

// Use local calendar days, including when a shared tablet wakes up tomorrow.
export function useDay() {
  const [day, setDay] = useState(dayNumber);
  useEffect(() => {
    const refresh = () => setDay(dayNumber());
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return day;
}

export function usePractice(key: MissionKey) {
  const {profile, commitProfile, saveState} = useAppStore();
  const data = profile.dailyMissions ?? {};
  function store(value: Practice) {
    commitProfile(current => ({
      ...current,
      dailyMissions: putCheck(current.dailyMissions ?? {}, key, value),
    }));
  }
  return {data, p: data.checks?.[key], day: useDay(), store, saved: saveState.status !== "error"};
}
