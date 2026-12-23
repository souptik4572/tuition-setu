"use server";

import * as settings from "@/lib/service/settings";

export const setQualityMode = async (on: boolean) => settings.setQualityMode(on);
