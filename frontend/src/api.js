import { IS_STATIC_SITE } from "./config.js";
import * as serverApi from "./services/serverApi.js";
import * as staticApi from "./services/staticApi.js";

const activeApi = IS_STATIC_SITE ? staticApi : serverApi;

export const searchJobs = activeApi.searchJobs;
export const fetchSpreadsheetColumns = activeApi.fetchSpreadsheetColumns;
export const downloadSpreadsheet = activeApi.downloadSpreadsheet;
