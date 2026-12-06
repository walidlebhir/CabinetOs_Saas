# Le provider est défini dans le module racine (infrastructure/main.tf).

# --- Availability Zones ---

data "aws_availability_zones" "available" {
  state = "available"
}


locals {
  azs = slice(data.aws_availability_zones.available.names, 0, 2)

  public_cidrs = ["10.0.1.0/24", "10.0.2.0/24"]
  app_cidrs    = ["10.0.11.0/24", "10.0.12.0/24"]
  db_cidrs     = ["10.0.21.0/24", "10.0.22.0/24"]

  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# --- VPC ---

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-vpc"
  })
}


# --- Public Subnets ---

resource "aws_subnet" "public" {
  count = 2

  vpc_id                  = aws_vpc.main.id
  cidr_block              = local.public_cidrs[count.index]
  availability_zone       = local.azs[count.index]
  map_public_ip_on_launch = true

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-public-${local.azs[count.index]}"
    Tier = "public"
  })
}

# --- Private App Subnets ---

resource "aws_subnet" "private_app" {
  count = 2

  vpc_id            = aws_vpc.main.id
  cidr_block        = local.app_cidrs[count.index]
  availability_zone = local.azs[count.index]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-app-${local.azs[count.index]}"
    Tier = "private-app"
  })
}

# --- Private DB Subnets ---

resource "aws_subnet" "private_db" {
  count = 2

  vpc_id            = aws_vpc.main.id
  cidr_block        = local.db_cidrs[count.index]
  availability_zone = local.azs[count.index]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-db-${local.azs[count.index]}"
    Tier = "private-db"
  })
}


# --- Internet Gateway ---

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-igw"
  })
}


# --- NAT Gateway unique ---
# Les appels AWS (ECR, S3, Logs, Secrets Manager) passent par les VPC endpoints
# definis dans le module deployment et ne traversent donc pas le NAT.
# Le NAT restant sert uniquement au trafic sortant sans endpoint (SMTP Gmail,
# appels externes eventuels). Un seul suffit : le trafic est faible et non critique.

# --> elastic ip qui permet au private subnet de comuniquer avec l'internet apartir de cette ip address 
resource "aws_eip" "nat" {
  domain = "vpc"

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-eip-nat"
  })
}

resource "aws_nat_gateway" "main" {

  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[0].id

  depends_on = [aws_internet_gateway.main]

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-nat"
  })
}



# --- Public route table (IGW) ---
# ---comment un trafic réseau doit etre acheminé 
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-public-rt"
    Tier = "public"
  })
}
#association de route table avec public subnet : 
resource "aws_route_table_association" "public" {
  count = 2

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}


# --- Private app route tables (endpoints AWS + NAT de secours) ---
# La route vers le prefix list S3 est ajoutee par le gateway endpoint et
# precedence sur 0.0.0.0/0. Les interface endpoints (ECR, Logs, Secrets Manager)
# resolvent en IP privee. Le NAT ne sert que au trafic sans endpoint (SMTP).

resource "aws_route_table" "private_app" {
  count = 2

  vpc_id = aws_vpc.main.id

  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main.id
  }

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-app-rt-${local.azs[count.index]}"
    Tier = "private-app"
  })
}

resource "aws_route_table_association" "private_app" {
  count = 2

  subnet_id      = aws_subnet.private_app[count.index].id
  route_table_id = aws_route_table.private_app[count.index].id
}

# --- Private DB route table (local only, no internet) ---

resource "aws_route_table" "private_db" {
  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${var.project_name}-${var.environment}-db-rt"
    Tier = "private-db"
  })
}

resource "aws_route_table_association" "private_db" {
  count = 2

  subnet_id      = aws_subnet.private_db[count.index].id
  route_table_id = aws_route_table.private_db.id
}
