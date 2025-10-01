import {TronWeb} from 'tronweb';

// Create an instance of TronWeb
const tronWeb = new TronWeb({
  fullHost: 'https://api.trongrid.io' // Use testnet: https://api.shasta.trongrid.io if needed
});

async function createWallet(): Promise<void> {
  try {
    const account = await tronWeb.createAccount();

    console.log('📬 Address (Base58):', account.address.base58);
    console.log('🧾 Address (Hex):', account.address.hex);
    console.log('🔐 Private Key:', account.privateKey);
  } catch (error) {
    console.error('Error creating wallet:', error);
  }
}

createWallet();