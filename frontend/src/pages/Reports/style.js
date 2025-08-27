import { makeStyles } from "@material-ui/core/styles"
export const useStyles = makeStyles(theme => ({
    container: {
            paddingTop: theme.spacing(4),
            paddingBottom: theme.spacing(4),
    },
    fixedHeightPaper: {
            padding: theme.spacing(2),
            display: "flex",
            overflow: "auto",
            flexDirection: "column",
            height: 240,
    },
    customFixedHeightPaper: {
            padding: theme.spacing(2),
            display: "flex",
            overflow: "auto",
            flexDirection: "column",
            height: 120,
    },
    customFixedHeightPaperLg: {
            padding: theme.spacing(2),
            display: "flex",
            overflow: "auto",
            flexDirection: "column",
            height: "100%",
    },
    btnReports: {
            marginBottom: "6vh"
    }
}))