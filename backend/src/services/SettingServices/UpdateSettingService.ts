import AppError from "../../errors/AppError";
import Setting from "../../models/Setting";

interface Request {
  limitUsers:number;
  limitWhatsapps:number;
}

const UpdateSettingService = async ({
  limitUsers, 
  limitWhatsapps
}: Request): Promise<Setting | undefined> => {
  const setting = await Setting.findOne({
    where: { key: "userCreation"}
  });

  if (!setting) {
    throw new AppError("ERR_NO_SETTING_FOUND", 404);
  }

  await setting.update({   
    limitUsers, 
    limitWhatsapps });

  return setting;
};

export default UpdateSettingService;
