/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { z } from "zod";

import { Button } from "@evoapi/design-system/button";
import { Form, FormInput, FormSelect, FormSwitch } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { useInstance } from "@/contexts/InstanceContext";

import { useFetchSip } from "@/lib/queries/sip/fetchSip";
import { useManageSip } from "@/lib/queries/sip/manageSip";

const formSchema = z.object({
  enabled: z.boolean(),
  host: z.string().min(1),
  port: z.coerce.number().int().min(1).max(65535),
  transport: z.enum(["udp", "tcp", "tls"]),
  extension: z.string().min(1),
  password: z.string(),
  domain: z.string(),
  codec: z.enum(["g711u", "g711a"]),
  callerId: z.string(),
  inboundTarget: z.string(),
});

type FormSchemaType = z.infer<typeof formSchema>;

const MASK = "********";

function Sip() {
  const { t } = useTranslation();
  const { instance } = useInstance();
  const [loading, setLoading] = useState(false);

  const { saveSip, removeSip } = useManageSip();
  const { data: sip } = useFetchSip({ instanceName: instance?.name, token: instance?.token });

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      enabled: false,
      host: "",
      port: 5060,
      transport: "udp",
      extension: "",
      password: "",
      domain: "",
      codec: "g711u",
      callerId: "",
      inboundTarget: "",
    },
  });

  useEffect(() => {
    if (sip) {
      form.reset({
        enabled: sip.enabled,
        host: sip.host,
        port: sip.port,
        transport: sip.transport,
        extension: sip.extension,
        password: sip.hasPassword ? MASK : "",
        domain: sip.domain ?? "",
        codec: sip.codec,
        callerId: sip.callerId ?? "",
        inboundTarget: sip.inboundTarget ?? "",
      });
    }
  }, [sip]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (data: FormSchemaType) => {
    if (!instance) return;
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        enabled: data.enabled,
        host: data.host,
        port: data.port,
        transport: data.transport,
        extension: data.extension,
        codec: data.codec,
      };
      if (data.password) payload.password = data.password;
      if (data.domain) payload.domain = data.domain;
      if (data.callerId) payload.callerId = data.callerId;
      if (data.inboundTarget) payload.inboundTarget = data.inboundTarget;

      await saveSip({ instanceName: instance.name, token: instance.token, data: payload as any });
      toast.success(t("sip.toast.success"));
    } catch (error: any) {
      console.error(t("sip.toast.error"), error);
      toast.error(`Error : ${error?.response?.data?.response?.message ?? t("sip.toast.error")}`);
    } finally {
      setLoading(false);
    }
  };

  const onRemove = async () => {
    if (!instance) return;
    setLoading(true);
    try {
      await removeSip({ instanceName: instance.name, token: instance.token });
      form.reset();
      toast.success(t("sip.toast.removed"));
    } catch (error: any) {
      toast.error(`Error : ${error?.response?.data?.response?.message ?? t("sip.toast.error")}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="w-full space-y-6">
        <div>
          <h3 className="mb-1 text-lg font-medium">{t("sip.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("sip.description")}</p>
          <Separator className="my-4" />
          <div className="mx-4 space-y-2 divide-y [&>*]:p-4">
            <FormSwitch name="enabled" label={t("sip.form.enabled.label")} className="w-full justify-between" helper={t("sip.form.enabled.description")} />
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem_10rem] md:gap-8">
              <FormInput name="host" label={t("sip.form.host.label")}>
                <Input placeholder="pabx.exemplo.com.br" />
              </FormInput>
              <FormInput name="port" label={t("sip.form.port.label")}>
                <Input type="number" />
              </FormInput>
              <FormSelect
                name="transport"
                label={t("sip.form.transport.label")}
                options={[
                  { value: "udp", label: "UDP" },
                  { value: "tcp", label: "TCP" },
                  { value: "tls", label: "TLS" },
                ]}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:gap-8">
              <FormInput name="extension" label={t("sip.form.extension.label")}>
                <Input />
              </FormInput>
              <FormInput name="password" label={t("sip.form.password.label")}>
                <Input type="password" autoComplete="new-password" />
              </FormInput>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 md:gap-8">
              <FormInput name="domain" label={t("sip.form.domain.label")}>
                <Input />
              </FormInput>
              <FormSelect
                name="codec"
                label={t("sip.form.codec.label")}
                options={[
                  { value: "g711u", label: "G.711 µ-law (PCMU)" },
                  { value: "g711a", label: "G.711 A-law (PCMA)" },
                ]}
              />
              <FormInput name="callerId" label={t("sip.form.callerId.label")}>
                <Input />
              </FormInput>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:gap-8">
              <FormInput name="inboundTarget" label={t("sip.form.inboundTarget.label")}>
                <Input placeholder="1000" />
              </FormInput>
              <p className="self-end pb-2 text-sm text-muted-foreground">{t("sip.form.inboundTarget.description")}</p>
            </div>
            <div className="flex justify-end gap-2 px-4 pt-6">
              {sip && (
                <Button type="button" variant="outline" disabled={loading} onClick={onRemove}>
                  {t("sip.button.remove")}
                </Button>
              )}
              <Button type="submit" disabled={loading}>
                {loading ? t("sip.button.saving") : t("sip.button.save")}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}

export { Sip };
