"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export const dynamic = "force-dynamic";
interface Contact {
  phone: string | null;
  phone2: string | null;
  map: string | null;
  time: string | null;
  email: string | null;
  address: string | null;
  open: string | null;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
  youtube: string | null;
  whatsapp: string | null;
}

interface MenuItem {
  label: string;
  href: string;
}

interface MenuCategory {
  label: string;
  href: string;
  image: string;
  items: MenuItem[];
}
type Doctor = {
  id: number;
  name: string;
  experience: string;
  role: string;
  time: string;
  days:string;
};
interface LayoutResponse {
  contact: Contact | null;
  stroke: {
    id: number;
    slug: string;
    title: string;
    icon: string;
  }[];
  doctor:Doctor[];
  neck: {
    id: number;
    slug: string;
    title: string;
  }[];
  cta: {
    title: string;
    sub: string;
    content: string;
    image: string;
  } | null;
  menu: MenuCategory[];
}

interface LayoutContextType {
  layoutData: LayoutResponse | null;
  loading: boolean;
}

const LayoutContext = createContext<LayoutContextType>({
  layoutData: null,
  loading: true,
});

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [layoutData, setLayoutData] = useState<LayoutResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "/api";

    fetch(`${baseUrl}/layout`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Layout request failed with status ${res.status}`);
        }
        return res.json() as Promise<LayoutResponse>;
      })
      .then((layoutRes) => {
        setLayoutData({
          contact: layoutRes.contact ?? null,
          menu: layoutRes.menu ?? [],
          stroke: layoutRes.stroke ?? [],
          neck: layoutRes.neck ?? [],
          doctor: layoutRes.doctor ?? [],
          cta: layoutRes.cta ?? null,
        });
      })
      .catch((error) => {
        console.error("Layout Fetch Error:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <LayoutContext.Provider value={{ layoutData, loading }}>
      {children}
    </LayoutContext.Provider>
  );
}

export const useLayoutData = () => useContext(LayoutContext);