import { ethers, HDNodeVoidWallet, HDNodeWallet, Mnemonic, Wallet, Wordlist, wordlists } from 'ethers';
import * as fs from "fs";

require('dotenv').config()
const phrase = process.env.PHRASE
const path = process.env.CHILD_TREE
const password = process.env.PASSWORD
const entropy = process.env.ENTROPY
   

/**
 * Create & show the randomly created wallets
 * @param count Number of wallets to create
 */
function createRandomAccounts(count: number) {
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

/**
 * Create child wallets by different methods
 */
function createChildWallets() {
    if (!phrase)
        throw new Error("PHRASE not defined in env")
    console.log(phrase)

    // console.log(Mnemonic.entropyToPhrase('0x2536dbf0332460307eaf5139434e3ea7'))

    // by function deriveChild()
    const wallet = Wallet.fromPhrase(phrase)
    console.log(wallet.path)
    console.log(wallet.deriveChild(0).path)
    console.log(wallet.deriveChild(1).path)

    // by path 
    // Metamask sequence 1, 2, 3
    // account1 is the same as `wallet` variable
    const account1 = HDNodeWallet.fromPhrase(phrase, '', "m/44'/60'/0'/0/0")
    console.log(account1.path)

    // account2 is not the same as `wallet.deriveChild(0)
    const account2 = HDNodeWallet.fromPhrase(phrase, '', "m/44'/60'/0'/0/1")
    console.log(account2.path)

    // account3 is not the same as `wallet.deriveChild(1)
    const account3 = HDNodeWallet.fromPhrase(phrase, '', "m/44'/60'/0'/0/2")
    console.log(account3.path)
}

/**
 * Create child wallets in different depth & index from mnemonic
 */
function createJSONWallet() {
    if (!phrase)
        throw new Error("PHRASE not defined in env")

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
    // console.log('File : ', filePath)

    fs.writeFileSync(filePath, wallet.encryptSync(password))
}

/**
 * Create an obfuscated seed list
 */
function createObfuscatedSeedList() {
    const wallets : HDNodeWallet[] = new Array();
    const strIndex = process.env.OBS_ARRAY?.split(" ")
    if (!strIndex) {
        throw new Error('Not ready in ENV')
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

    // console.log("PH : ", wallets[wallets.length - 1].mnemonic?.phrase);
}

/**
 * Verify phrase is matched with entropy
 */
function checkPhraseVailidity() {
    if (!phrase)
        throw new Error('PHRASE not defined in env')
    
    if (!entropy)
        throw new Error('Entropy not defined in env')

    if (Mnemonic.phraseToEntropy(phrase) === entropy) {
        console.log('Matched')
    } else {
        console.log('Not matched')
    }
}

createObfuscatedSeedList()
// checkPhraseVailidity()

// createRandomAccounts(3)
// createChildWallets()

// createJSONWallet()
