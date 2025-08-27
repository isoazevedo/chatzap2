import React, { useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import FormControl from "@material-ui/core/FormControl";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import Autocomplete, {
  createFilterOptions,
} from "@material-ui/lab/Autocomplete/Autocomplete";
import { TextField } from "@material-ui/core";
import CircularProgress from "@material-ui/core/CircularProgress";
const useStyles = makeStyles((theme) => ({
  chips: {
    display: "flex",
    flexWrap: "wrap",
  },
  chip: {
    margin: 2,
  },
}));

const filterOptions = createFilterOptions({
  trim: true,
});

const expedientAutoComplete = ({ label, route, value, onChange }) => {
  const classes = useStyles();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        if (value?.id) {
          setSelected(value);
        }
      } catch (err) {
        toastError(err);
      }
    })();
  }, [value]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/${route}`);
        setOptions(Object.values(data)[0]);
      } catch (err) {
        toastError(err);
      }
    })();
  }, []);

  useEffect(() => {
    if (searchParam.length < 2) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchDatas = async () => {
        try {
          const { data } = await api.get(`/${route}`, {
            params: { searchParam },
          });
          setOptions(Object.values(data)[0]);
          setLoading(false);
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };

      fetchDatas();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam]);

  return (
    <div style={{ marginTop: 6 }}>
      <FormControl fullWidth margin="dense" variant="outlined">
        <Autocomplete
          getOptionLabel={(option) => `${option.name}`}
          onChange={(e, newValue) => {
            setSelected(newValue);
            onChange(newValue);
          }}
          fullWidth
          key={route}
          value={selected}
          options={options}
          filterOptions={filterOptions}
          freeSolo
          autoHighlight
          noOptionsText={i18n.t("transferTicketModal.noOptions")}
          loading={loading}
          renderInput={(params) => (
            <TextField
              {...params}
              label={label}
              variant="outlined"
              autoFocus
              fullWidth
              onChange={(e) => setSearchParam(e.target.value)}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <React.Fragment>
                    {loading ? (
                      <CircularProgress color="inherit" size={20} />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </React.Fragment>
                ),
              }}
            />
          )}
        />
      </FormControl>
    </div>
  );
};

export default expedientAutoComplete;
