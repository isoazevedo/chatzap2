import React, { useState, useRef, useEffect } from "react";
import { FormControl, TextField, Button, CircularProgress, makeStyles, Grid, Paper, FormControlLabel, Checkbox } from "@material-ui/core";
import SearchIcon from "@material-ui/icons/Search";
import { i18n } from "../../translate/i18n";
import moment from "moment";

const useStyles = makeStyles((theme) => ({
    mainPaper: {
        flex: 1,
        padding: theme.spacing(1),
        overflowY: "scroll",
        ...theme.scrollbarStyles,
    },
    searchInputWrapper: {
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    searchItem: {
        flex: "1 1 300px",
        minWidth: 300,
        marginBottom: theme.spacing(2),
    },
}));

const SearchContacts = ({ handleSearchResults, handlePauseSocket, pauseSocket, onDeleteFiltered, contactCount, currentFilters }) => {
    const classes = useStyles();
    const [searchParam, setSearchParam] = useState("");
    const [searchContactId, setSearchContactId] = useState("");
    const [searchInitialDate, setInitialDate] = useState(moment().add(-30, "days").format("YYYY-MM-DDTHH:mm"));
    const [searchFinalDate, setFinalDate] = useState(moment().add(0, "days").format("YYYY-MM-DDTHH:mm"));
    const [numberPrefix, setNumberPrefix] = useState("");
    const [invertPrefix, setInvertPrefix] = useState(false);
    const searchInputRef = useRef();

    const handleSearch = () => {
        handleSearchResults({
            searchParam,
            searchContactId,
            searchInitialDate,
            searchFinalDate,
            numberPrefix,
            invertPrefix: invertPrefix.toString()
        });
    };

    return (
        <Paper>
            <Grid style={{ padding: 12 }} container spacing={2}>
                <Grid item xs={4} sm={3}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <TextField
                            variant="outlined"
                            size="small"
                            type="search"
                            placeholder="Buscar por Nome, Número ou Email"
                            onChange={e => setSearchParam(e.target.value.toLowerCase())}
                            inputRef={searchInputRef}
                        />
                    </FormControl>
                </Grid>
                
                <Grid item xs={4} sm={3}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <TextField
                            variant="outlined"
                            size="small"
                            type="search"
                            placeholder="ID do Contato"
                            onChange={e => setSearchContactId(e.target.value)}
                            inputRef={searchInputRef}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={4} sm={3}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <TextField
                            variant="outlined"
                            size="small"
                            type="search"
                            placeholder="Prefixo do Número (ex: 55)"
                            onChange={e => setNumberPrefix(e.target.value)}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={4} sm={3}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={invertPrefix}
                                onChange={(e) => setInvertPrefix(e.target.checked)}
                                color="primary"
                            />
                        }
                        label="Inverter Prefixo (excluir números com este prefixo)"
                    />
                </Grid>

                <Grid item xs={4} sm={4}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <div style={{ display: "flex" }}>
                            <TextField
                                size="small"
                                style={{ marginRight: 6 }}
                                label={i18n.t("reports.searchInitialDate")}
                                type="datetime-local"
                                name="searchInitialDate"
                                variant="outlined"
                                fullWidth
                                value={moment(searchInitialDate).format("YYYY-MM-DDTHH:mm")}
                                onChange={e => setInitialDate(e.target.value)}
                            />
                            <TextField
                                size="small"
                                label={i18n.t("reports.searchFinalDate")}
                                type="datetime-local"
                                name="searchFinalDate"
                                variant="outlined"
                                fullWidth
                                value={moment(searchFinalDate).format("YYYY-MM-DDTHH:mm")}
                                onChange={e => setFinalDate(e.target.value)}
                            />
                        </div>
                    </FormControl>
                </Grid>

                <Grid item xs={4} sm={2}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <Button
                            endIcon={<SearchIcon className={classes.searchIcon} />}
                            variant="contained"
                            color="primary"
                            onClick={handleSearch}
                        >
                            Buscar
                        </Button>
                    </FormControl>
                </Grid>

                <Grid item xs={4} sm={2}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <Button
                            variant="contained"
                            color={pauseSocket ? "secondary" : "default"}
                            onClick={handlePauseSocket}
                        >
                            {pauseSocket ? "Continuar Realtime" : "Pausar Realtime"}
                        </Button>
                    </FormControl>
                </Grid>

                <Grid item xs={4} sm={2}>
                    <FormControl fullWidth margin="dense" variant="outlined">
                        <Button
                            variant="contained"
                            color="secondary"
                            onClick={onDeleteFiltered}
                            disabled={!contactCount || contactCount === 0}
                        >
                            Deletar Filtrados ({contactCount || 0})
                        </Button>
                    </FormControl>
                </Grid>
            </Grid>
        </Paper>
    );
};

export default SearchContacts; 