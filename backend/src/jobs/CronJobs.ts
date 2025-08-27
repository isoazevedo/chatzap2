import { CronJob } from 'cron';
import { logger } from '../utils/logger';

const cronJobs = () => {
    logger.debug("Started Function CronJobs")


    const restartApplication = new CronJob('5 5 * * 1-5', async () => {                                   //'Este job cron está sendo executado de segunda a sexta-feira às 9:00 e 16:00.'
        logger.debug("Restart app by CronJob Node JS");


        setTimeout(() => {
            process.exit(0)
        }, 10000);
    },
        null,
        true,
        'America/Sao_Paulo');

}

export default cronJobs
