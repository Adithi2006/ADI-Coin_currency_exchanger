/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADI_COIN_ADDRESS?: string;
  readonly VITE_ADI_EXCHANGE_ADDRESS?: string;
  readonly VITE_ADI_FAUCET_ADDRESS?: string;
  readonly VITE_MOCK_USD_ADDRESS?: string;
  readonly VITE_MOCK_INR_ADDRESS?: string;
  readonly VITE_MOCK_EUR_ADDRESS?: string;
  readonly VITE_MOCK_GBP_ADDRESS?: string;
  readonly VITE_CHAIN_ID?: string;
  readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
