package com.laura.easyflights.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailServer {

    private static final Logger logger = LoggerFactory.getLogger(EmailServer.class);

    @Autowired
    private JavaMailSender mailSender;

    // ===========================================
    // CORREO DE BIENVENIDA
    // ===========================================
    public void sendConfirmationEmail(String toEmail, String toUsername) {
        logger.info("📧 Enviando correo de bienvenida a {}", toEmail);

        if (toEmail == null || toEmail.isBlank() || toUsername == null || toUsername.isBlank()) {
            throw new IllegalArgumentException("El correo y el nombre de usuario son obligatorios para enviar el correo de bienvenida.");
        }

        String loginUrl = "http://localhost:3000/login";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("¡Bienvenido a EasyFlight App!");
        message.setText(String.format("""
                Hola %s,

                Tu registro ha sido exitoso.

                Nombre de usuario: %s
                Email: %s

                Puedes iniciar sesión aquí: %s

                Gracias por unirte a EasyFlight ✈️
                """, toUsername, toUsername, toEmail, loginUrl));
        message.setFrom("easyflight@gmail.com");

        mailSender.send(message);
        logger.info("Correo de bienvenida enviado exitosamente a {}", toEmail);
    }

    // ===========================================
    // CORREO DE CONFIRMACIÓN DE RESERVA
    // ===========================================
    public void sendReservationEmail(
            String toEmail,
            String toName,
            String productName,
            String startDate,
            String endDate,
            String status) throws MessagingException {

        logger.info("📩 Enviando correo de confirmación de reserva a {}", toEmail);

        if (toEmail == null || toEmail.isBlank() || toName == null || toName.isBlank()) {
            throw new IllegalArgumentException("El correo y el nombre son obligatorios para enviar la confirmación.");
        }

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setTo(toEmail);
        helper.setSubject("Confirmación de tu reserva en EasyFlights ✈️");

        String html = """
                <div style="font-family: Arial, sans-serif; color: #333; max-width:600px; margin:auto;">
                    <h2 style="color:#187b7b;">¡Reserva confirmada!</h2>
                    <p>Hola <strong>%s</strong>,</p>
                    <p>Tu reserva ha sido creada con éxito en <strong>EasyFlights</strong>.</p>

                    <table style="width:100%%; border-collapse:collapse; margin:20px 0;">
                        <tr><td style="padding:8px; border:1px solid #ddd;"><b>Producto</b></td>
                            <td style="padding:8px; border:1px solid #ddd;">%s</td></tr>
                        <tr><td style="padding:8px; border:1px solid #ddd;"><b>Fecha inicio</b></td>
                            <td style="padding:8px; border:1px solid #ddd;">%s</td></tr>
                        <tr><td style="padding:8px; border:1px solid #ddd;"><b>Fecha fin</b></td>
                            <td style="padding:8px; border:1px solid #ddd;">%s</td></tr>
                        <tr><td style="padding:8px; border:1px solid #ddd;"><b>Estado</b></td>
                            <td style="padding:8px; border:1px solid #ddd;">%s</td></tr>
                    </table>

                    <h3 style="color:#187b7b;">📞 Información de contacto del proveedor</h3>
                    <p>
                        EasyFlights Colombia<br/>
                        Dirección: Calle 123 #45-67, Bogotá, Colombia<br/>
                        Teléfono: +57 1 234 5678<br/>
                        Correo: soporte@easyflights.com
                    </p>

                    <hr style="margin:20px 0;"/>
                    <p style="font-size:12px; color:#888; text-align:center;">
                        EasyFlights - Tu viaje empieza aquí ✈️
                    </p>
                </div>
                """.formatted(toName, productName, startDate, endDate, status);

        helper.setText(html, true);
        helper.setFrom("easyflight@gmail.com");

        mailSender.send(message);
        logger.info("Correo de confirmación de reserva enviado correctamente a {}", toEmail);
    }
}
