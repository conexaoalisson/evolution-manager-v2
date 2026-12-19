import { useQuery } from "@tanstack/react-query";

import { api } from "../api";
import { UseQueryParams } from "../types";

export interface SipConfig {
  enabled: boolean;
  host: string;
  port: number;
  transport: "udp" | "tcp" | "tls";
  extension: string;
  password: string;
  hasPassword?: boolean;
  domain?: string | null;
  codec: "g711u" | "g711a";
  callerId?: string | null;
  inboundTarget?: string | null;
}

interface IParams {
  instanceName: string | null;
  token: string;
}

const queryKey = (params: Partial<IParams>) => ["sip", "fetchSip", JSON.stringify(params)];

export const fetchSip = async ({ instanceName, token }: IParams) => {
  const response = await api.get(`/sip/find/${instanceName}`, {
    headers: { apiKey: token },
  });
  return response.data;
};

export const useFetchSip = (props: UseQueryParams<SipConfig | null> & Partial<IParams>) => {
  const { instanceName, token, enabled, ...rest } = props;
  return useQuery<SipConfig | null>({
    ...rest,
    queryKey: queryKey({ instanceName, token }),
    queryFn: () => fetchSip({ instanceName: instanceName!, token: token! }),
    enabled: !!instanceName && (enabled ?? true),
  });
};
