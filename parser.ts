import * as fs from 'fs';
import * as dfns from 'date-fns';
import log4js from 'log4js';
import {Account, Transaction} from './index.ts';

log4js.configure({
    appenders: {
        file: { type: 'fileSync', filename: 'logs/debug.log' }
    },
    categories: {
        default: { appenders: ['file'], level: 'debug'}
    }
});
const logger = log4js.getLogger('index.ts');
logger.level = "debug";

export function parseCsvTransactions(filename: string, accounts: Account[], transactions : Transaction[]) {
    try{
        const transactionsData = fs.readFileSync(filename, 'utf-8').split('\n');
    
        transactionsData.slice(1, transactionsData.length).forEach((line: string) => {        //slice to avoid top
            const data: string[] = line.split(',');
    
            const date: Date = dfns.parse(data[0]!, "dd/MM/yyyy", new Date());
            const from: string = data[1]!;
            const to: string = data[2]!;
            const narrative: string = data[3]!;
            const ammount: number = Number(data[4]);
    
            let fromAccount: Account | undefined;
            let toAccount: Account | undefined;
    
            if(accounts.length > 0){
                fromAccount = accounts.find(account => account.name.toUpperCase() === from.toUpperCase());
                toAccount = accounts.find(account => account.name.toUpperCase() === to.toUpperCase());
            }
    
            if (!fromAccount) {
                fromAccount = new Account(from, 0);
                accounts.push(fromAccount);
            }
    
            if (!toAccount) {
                toAccount = new Account(to, 0);
                accounts.push(toAccount);
            }
    
            transactions.push(new Transaction(date, fromAccount, toAccount, narrative, ammount))
        });
    }
    catch(e){
        let result = (e as Error).message;
        logger.error(result);
    }
}