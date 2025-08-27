import Setting from "../../models/Setting";

const ListSettingsService = async (): Promise<Setting | undefined> => {
  const setting = await Setting.findByPk("userCreation");

  return setting
};

export default ListSettingsService;
