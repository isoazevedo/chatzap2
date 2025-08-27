import ShowService from "./ShowService";

interface WorkingHourData {
  type: string;
  description: string;
  startHour: Date;
  endHour: Date;
}

interface Request {
  workingHourData: WorkingHourData;
  workingHourId: string | number;
}

const UpdateService = async ({
  workingHourData,
  workingHourId
}: Request) => {
  const workingHour = await ShowService(workingHourId);



  const {
    type,
    startHour,
    endHour,
    description
  } = workingHourData;



  await workingHour.update({
    type,
    startHour,
    endHour,
    description
  });


  return workingHour;
};

export default UpdateService;
