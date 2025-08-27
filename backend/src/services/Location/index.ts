import { Op, Sequelize } from "sequelize";
import AppError from "../../errors/AppError";
import Location from "../../models/Location";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}
export const createLocation = async (name: string, latitude: string, longitude: string) => {
  const location = await Location.create({ name, latitude, longitude });
  return location;
};

export const getLocation = async (id: number) => {
  const location = await Location.findByPk(id);
  if (!location) {
    throw new AppError("Location not found", 404);
  }
  return location;
};

export const listLocations = async ({searchParam = "", pageNumber = "1"}:Request) => {

  const whereCondition = {
    [Op.or]: [
      {
        "$Location.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("Location.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      }
    ]
  };


  const limit = 20;
  const offset = limit * (+pageNumber - 1);
  const {count, rows: locations} = await Location.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });
  const hasMore = count > offset + locations.length;
  return {
    locations,
    count,
    hasMore
  };
};

export const updateLocation = async (id: number, name: string, latitude: string, longitude: string) => {
  const location = await getLocation(id);
  location.name = name;
  location.latitude = latitude;
  location.longitude = longitude;
  await location.save();
  return location;
};

export const deleteLocation = async (id: number) => {
  const location = await getLocation(id);
  await location.destroy();
};

/* -26.340417958485848, -48.8809213156802 */