"use client";

import { useEffect, useState } from "react";
import { user as defaultUser } from "./user";

export function useProfile() {
  const [profile, setProfile] = useState(defaultUser);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setProfile({
      username: params.get("username") || defaultUser.username,
      avatarUrl: params.get("avatar") || defaultUser.avatarUrl,
    });
  }, []);

  return profile;
}
