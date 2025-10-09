package com.laura.easyflights.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;

@Service
public class EmailServer {

    private static final Logger logger = LoggerFactory.getLogger(EmailServer.class);

    @Autowired
    private JavaMailSender mailSender;

    // ===========================================
    // CORREO DE BIENVENIDA
    // ===========================================
    public void sendConfirmationEmail(String toEmail, String toUsername) {
        String loginUrl = "http://localhost:3000/login";
        logger.info("Iniciando envío de correo de bienvenida a {}", toEmail);

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("¡Bienvenido a EasyFlight App!");
            message.setText("Hola " + toUsername +
                    ",\n\nTu registro ha sido exitoso.\n\nNombre de usuario: "
                    + toUsername + "\nEmail: " + toEmail +
                    "\n\nPuedes iniciar sesión aquí: " + loginUrl +
                    "\n\nGracias por unirte a EasyFlight.\n\n✈️");
            message.setFrom("easyflight@gmail.com");

            mailSender.send(message);
            logger.info("Correo de bienvenida enviado exitosamente a {}", toEmail);

        } catch (Exception e) {
            logger.error("Error al enviar correo de bienvenida a {}: {}", toEmail, e.getMessage());
        }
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

        logger.info("📩 Preparando correo de confirmación de reserva para {}", toEmail);

        try {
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
                                <tr>
                                    <td style="padding:8px; border:1px solid #ddd;"><b>Producto</b></td>
                                    <td style="padding:8px; border:1px solid #ddd;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding:8px; border:1px solid #ddd;"><b>Fecha inicio</b></td>
                                    <td style="padding:8px; border:1px solid #ddd;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding:8px; border:1px solid #ddd;"><b>Fecha fin</b></td>
                                    <td style="padding:8px; border:1px solid #ddd;">%s</td>
                                </tr>
                                <tr>
                                    <td style="padding:8px; border:1px solid #ddd;"><b>Estado</b></td>
                                    <td style="padding:8px; border:1px solid #ddd;">%s</td>
                                </tr>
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

            helper.setText(html, true); // true = HTML
            helper.setFrom("easyflight@gmail.com");

            mailSender.send(message);
            logger.info("Correo de confirmación enviado correctamente a {}", toEmail);

        } catch (MessagingException e) {
            logger.error("Error de formato MIME al enviar correo a {}: {}", toEmail, e.getMessage());
            throw e; // lo relanzamos para manejo superior
        } catch (Exception e) {
            logger.error("Error inesperado al enviar correo de reserva a {}: {}", toEmail, e.getMessage());
        }
    }
}
