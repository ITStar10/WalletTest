import { ethers, HDNodeVoidWallet, HDNodeWallet, Mnemonic, Wallet, Wordlist, wordlists } from 'ethers';
import * as fs from "fs";

/**
 * Show the randomly created wallets
 * @param count Number of wallets to create
 */
export function showRandomAccounts(count: number) {
    for (let i = 0; i < count; i++) {
        const wallet = Wallet.createRandom()

        console.log('{');
        console.log(`mnemonic: '${wallet.mnemonic?.phrase}',`);
        console.log(`address: '${wallet.address}',`);
        console.log(`privateKey: '${wallet.privateKey}',`);
        console.log(`publicKey : '${wallet.publicKey}',`);
        console.log('},');
    }
}

export enum enumChildWalletMode {
    DERIVE,
    METAMASK
}
/**
 * Create child wallets by different methods
 */
export function showChildWallets(phrase: string | undefined, mode: enumChildWalletMode, count: number) {
    if (!phrase)
        throw new Error("Input phrase to create child wallets")
    
    // console.log(phrase)

    // by function deriveChild()
    if (mode === enumChildWalletMode.DERIVE) {
        const wallet = Wallet.fromPhrase(phrase)
        console.log(wallet.path)
        for (let i = 1; i < count; i++) {
            console.log(wallet.deriveChild(i-1).path)
        }
    } else {
        // by path 
        // Metamask sequence 1, 2, 3
        // account1 is the same as `wallet` variable
        const path = "m/44'/60'/0'/0/";
        for (let i = 0; i < count; i++) {
            const account = HDNodeWallet.fromPhrase(phrase, '', path + i);
            console.log(account.path);
        }
    }
}

/**
 * Create child wallets in different depth & index from mnemonic
 */
function createJSONWallet(
    phrase: string | undefined,
    path: string | undefined,
    password: string | undefined
) {
    if (!phrase)
        throw new Error("PHRASE not defined")

    if (!path)
        throw new Error('Path not defined')

    if (!password)
        throw new Error('Password not defined')
    
    const wallet = HDNodeWallet.fromPhrase(phrase, password, path)
    console.log("Address: ", wallet.address)

    const dir = __dirname;
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir)
    }

    const filePath = dir + "/" + wallet.address + ".json"
    console.log('File : ', filePath)

    fs.writeFileSync(filePath, wallet.encryptSync(password))
}

/**
 * Show obfuscated seed list
 * @param obs_array Index array for obfuscating
 */
function showObfuscatedSeedList(obs_array: string) {
    const wallets : HDNodeWallet[] = new Array();
    const strIndex = obs_array.split(" ")
    if (!strIndex) {
        throw new Error('Obfuscating index array not ready')
    }
    const mainIndex : number[] = []
    for (let i = 0; i < 12; i++) {
        mainIndex[i] = parseInt(strIndex[i])
    }

    const wordList : string[][] = []

    for (let i = 0; i < 12; i++) {
        wallets.push(Wallet.createRandom())
        wordList[i] = wallets[i].mnemonic?.phrase.split(" ")!;
        // console.log(wordList[i])
    }

    for (let i = 0; i < 12; i++) {
        let itemIndex = Math.floor(Math.random() * 10)
        let line = ""

        for (let j = 0; j < 12; j++) {
            if (j === mainIndex[i]) {
                line += wordList[11][i] + " ";
            } else {
                line += wordList[itemIndex][i] + " ";
                itemIndex = (itemIndex + 1) % 11;
            }
        }
        console.log(`${line}`)
    }

    const entropy = Mnemonic.phraseToEntropy(wallets[wallets.length - 1].mnemonic?.phrase!).substring(2)
    console.log("15f3" + entropy +"4537")
}

/**
 * Verify phrase is matched with entropy
 */
export function checkPhraseVailidity(phrase: string|undefined, entropy: string|undefined) {
    if (!phrase)
        throw new Error('PHRASE not defined')
    
    if (!entropy)
        throw new Error('Entropy not defined')

    if (Mnemonic.phraseToEntropy(phrase) === entropy) {
        console.log('Matched')
    } else {
        console.log('Not matched')
    }
}