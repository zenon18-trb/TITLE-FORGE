

package com.image.imageprocessing;

import com.image.imageprocessing.filter.GreyScaleFilter;
import com.image.imageprocessing.filter.ImageFilter;
import com.image.imageprocessing.image.DrawMultipleImagesOnCanvas;
import com.image.imageprocessing.io.FileImageIO;
import com.image.imageprocessing.io.ImageReadInf;
import com.image.imageprocessing.processor.ImageProcessor;
import javafx.application.Application;
import javafx.application.Platform;
import javafx.stage.Stage;

import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;

public class HelloApplication extends Application {
    @Override
    public void start(Stage stage) throws IOException {
        DrawMultipleImagesOnCanvas drawMultipleImagesOnCanvas = DrawMultipleImagesOnCanvas.getInstance();
        drawMultipleImagesOnCanvas.initialize(stage);


        String imagePath = "D:\\MY_INTELLIJ_PROJECTS\\Image-processing-main\\src\\main\\java\\com\\image\\imageprocessing\\io\\test.jpg";

        File file = new File(imagePath);
        if (!file.exists()) {
            System.err.println("got no image" + file.getAbsolutePath());
            return;
        }

        ImageReadInf imageIO = new FileImageIO();
        BufferedImage image = imageIO.readImage(imagePath);

        if (image == null) {
            System.err.println("could not read image from path: " + imagePath);
            return;
        }

        ImageProcessor processor = new ImageProcessor();
        ImageFilter imageFilter = new GreyScaleFilter();
        processor.processImage(image, 10, imageFilter, drawMultipleImagesOnCanvas);

        Platform.setImplicitExit(false);
    }

    public static void main(String[] args) {
        launch();
    }
}