import ShowUserService from "./ShowUserService";

export const disconnectUserService = async (userId: string | number) => {
  const user = await ShowUserService(userId);
  await user.update({tokenVersion:0});
  return user;
};


