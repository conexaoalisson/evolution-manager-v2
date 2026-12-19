import { api } from "../api";
import { useManageMutation } from "../mutateQuery";
import { SipConfig } from "./fetchSip";

interface IParams {
  instanceName: string;
  token: string;
  data: Partial<SipConfig>;
}

const saveSip = async ({ instanceName, token, data }: IParams) => {
  const response = await api.post(`/sip/set/${instanceName}`, data, {
    headers: { apikey: token },
  });
  return response.data;
};

const removeSip = async ({ instanceName, token }: Omit<IParams, "data">) => {
  const response = await api.delete(`/sip/delete/${instanceName}`, {
    headers: { apikey: token },
  });
  return response.data;
};

export function useManageSip() {
  const invalidateKeys = [["sip", "fetchSip"]];
  return {
    saveSip: useManageMutation(saveSip, { invalidateKeys }),
    removeSip: useManageMutation(removeSip, { invalidateKeys }),
  };
}
