

module com.image.imageprocessing {
    requires javafx.controls;
    requires javafx.fxml;
    requires javafx.web;
    requires javafx.swing;
    requires java.desktop;

    requires org.controlsfx.controls;
    requires com.dlsc.formsfx;
    requires net.synedra.validatorfx;
    requires org.kordamp.ikonli.javafx;
    requires org.kordamp.bootstrapfx.core;

    opens com.image.imageprocessing to javafx.fxml;
    opens com.image.imageprocessing.filter to javafx.fxml;

    exports com.image.imageprocessing;
    exports com.image.imageprocessing.image;
    exports com.image.imageprocessing.filter;
}