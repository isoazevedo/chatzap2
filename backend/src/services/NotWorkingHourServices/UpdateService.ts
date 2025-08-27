import ShowService from "./ShowService";

interface WorkingHourData {
  type: string;
  message:string;
  description: string;
  startHour: Date;
  endHour: Date;
}

interface Request {
  notWorkingHourData: WorkingHourData;
  notWorkingHourId: string | number;
}

const UpdateService = async ({
  notWorkingHourData,
  notWorkingHourId
}: Request) => {
  const notWorkingHour = await ShowService(notWorkingHourId);



  const {
    type,
    message,
    startHour,
    endHour,
    description
  } = notWorkingHourData;



  await notWorkingHour.update({
    type,
    message,
    startHour,
    endHour,
    description
  });


  return notWorkingHour;
};

export default UpdateService;
