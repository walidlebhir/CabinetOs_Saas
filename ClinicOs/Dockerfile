
# partie de build notre application and dependance POM.xml (maven)

FROM maven:3.9.9-eclipse-temurin-21 AS builder

WORKDIR /app

COPY pom.xml .

RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B clean package -DskipTests

# from application copy part of build
FROM eclipse-temurin:21-jre

LABEL authors="PC"

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
# copy aussi partie de build
COPY --from=builder /app/target/ClinicOs.jar app.jar

EXPOSE 8080

# execution l'orsque on lance container
ENTRYPOINT ["java", "-jar", "app.jar"]
